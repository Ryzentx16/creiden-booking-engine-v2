import { transaction } from '../infrastructure/database.js';
import { findBookingById, countWaitlistUpTo } from '../infrastructure/repositories/booking.repo.js';
import { BookingNotFoundError } from '../shared/errors/service.error.js';

// The booking and its waitlist position are read in one transaction so they agree with each other.
export function getBookingService(bookingId) {
  return transaction(async (tx) => {
    const booking = await findBookingById(bookingId, tx);
    if (!booking) throw new BookingNotFoundError(bookingId);

    const waitlistPosition =
      booking.status === 'waitlisted' ? await countWaitlistUpTo(booking.classId, booking.seq, tx) : null;

    return {
      booking_id: booking.bookingId,
      class_id: booking.classId,
      member_id: booking.memberId,
      status: booking.status,
      waitlist_position: waitlistPosition,
    };
  });
}
