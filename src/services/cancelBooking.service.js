import { transaction } from '../infrastructure/database.js';
import { findMemberById } from '../infrastructure/repositories/member.repo.js';
import { findBookingById, updateBookingStatus, findWaitlist } from '../infrastructure/repositories/booking.repo.js';
import { isMembershipActive } from './membership.rules.js';
import { BookingNotFoundError, AlreadyCancelledError } from '../shared/errors/service.error.js';

// Cancelling a booked seat and handing it to the next member is one transaction:
// a seat can never be freed without being handed on.
export function cancelBookingService(bookingId) {
  return transaction(async (tx) => {
    const booking = await findBookingById(bookingId, tx);
    if (!booking) throw new BookingNotFoundError(bookingId);
    if (booking.status === 'cancelled' || booking.status === 'skipped') throw new AlreadyCancelledError();

    await updateBookingStatus(bookingId, 'cancelled', tx);

    // Only a booked seat frees a spot. Cancelling a waitlist entry just removes it from the line.
    const promotedBookingId = booking.status === 'booked' ? await promoteNext(booking.classId, tx) : null;
    return { booking_id: bookingId, status: 'cancelled', promoted_booking_id: promotedBookingId };
  });
}

// Give the freed seat to the first eligible member on the waitlist.
// Members whose membership has expired are marked 'skipped', and we move on to the next one.
async function promoteNext(classId, tx) {
  for (const entry of await findWaitlist(classId, tx)) {
    const member = await findMemberById(entry.memberId, tx);
    if (isMembershipActive(member)) {
      await updateBookingStatus(entry.bookingId, 'booked', tx);
      return entry.bookingId;
    }
    await updateBookingStatus(entry.bookingId, 'skipped', tx);
  }
  return null;
}
