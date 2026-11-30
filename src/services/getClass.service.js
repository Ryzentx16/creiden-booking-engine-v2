import { transaction } from '../infrastructure/database.js';
import { findClassById } from '../infrastructure/repositories/class.repo.js';
import { findBookedMemberIds, findWaitlist } from '../infrastructure/repositories/booking.repo.js';
import { ClassNotFoundError } from '../shared/errors/service.error.js';

// Reads the class and its bookings in one transaction, so booked_count, booked_member_ids and the waitlist
// always agree with each other.
export function getClassService(classId) {
  return transaction(async (tx) => {
    const gymClass = await findClassById(classId, tx);
    if (!gymClass) throw new ClassNotFoundError(classId);

    const bookedMemberIds = await findBookedMemberIds(classId, tx);
    const waitlist = await findWaitlist(classId, tx);

    return {
      id: gymClass.id,
      name: gymClass.name,
      capacity: gymClass.capacity,
      booked_count: bookedMemberIds.length,
      booked_member_ids: bookedMemberIds,
      waitlist: waitlist.map((entry, index) => ({
        booking_id: entry.bookingId,
        member_id: entry.memberId,
        position: index + 1,
      })),
    };
  });
}
