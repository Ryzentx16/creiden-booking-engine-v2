import crypto from "node:crypto";
import { transaction } from "../infrastructure/database.js";
import { findClassById } from "../infrastructure/repositories/class.repo.js";
import { findMemberById } from "../infrastructure/repositories/member.repo.js";
import {
  findActiveBooking,
  countBookedSeats,
  createBooking,
  countWaitlistUpTo,
} from "../infrastructure/repositories/booking.repo.js";
import {
  findSavedResponse,
  saveResponse,
} from "../infrastructure/repositories/idempotencyKey.repo.js";
import { isMembershipActive } from "./membership.rules.js";
import {
  ClassNotFoundError,
  MemberNotFoundError,
  MembershipInactiveError,
  AlreadyBookedError,
} from "../shared/errors/service.error.js";

// Returns { replayed, booking }. replayed is true when this Idempotency-Key was already used:
// the controller then answers 200 with the saved response instead of 201.
export function createBookingService(idempotencyKey, classId, memberId) {
  return transaction(async (tx) => {
    // 1. Double tap: this key was already handled, so return exactly what we returned the first time.
    const savedResponse = await findSavedResponse(idempotencyKey, tx);
    if (savedResponse) return { replayed: true, booking: savedResponse };

    // 2. Business rules. Errors are not saved under the key, so the client can fix the problem and retry.
    const gymClass = await findClassById(classId, tx);
    if (!gymClass) throw new ClassNotFoundError(classId);

    const member = await findMemberById(memberId, tx);
    if (!member) throw new MemberNotFoundError(memberId);
    if (!isMembershipActive(member)) throw new MembershipInactiveError();

    if (await findActiveBooking(classId, memberId, tx))
      throw new AlreadyBookedError();

    // 3. Take a seat if one is free, otherwise join the end of the waitlist.
    const bookedSeats = await countBookedSeats(classId, tx);
    const status = bookedSeats < gymClass.capacity ? "booked" : "waitlisted";
    const saved = await createBooking(
      { bookingId: crypto.randomUUID(), classId, memberId, status },
      tx,
    );

    const booking = {
      booking_id: saved.bookingId,
      class_id: classId,
      member_id: memberId,
      status,
    };
    if (status === "waitlisted")
      booking.waitlist_position = await countWaitlistUpTo(
        classId,
        saved.seq,
        tx,
      );

    // 4. Remember the response under this key, in the same transaction as the booking itself.
    await saveResponse(idempotencyKey, booking, tx);
    return { replayed: false, booking };
  });
}
