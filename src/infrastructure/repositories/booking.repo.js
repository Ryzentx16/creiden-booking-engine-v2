// Database access for bookings. Every function takes an optional `db`: pass the transaction client `tx`
// to run it inside a transaction.
//
// Each booking has a `seq` number that only goes up (the order in which we accepted requests),
// so the waitlist of a class is simply its waitlisted bookings ordered by seq.
import { prisma } from '../database.js';

export const findBookingById = (bookingId, db = prisma) => db.booking.findUnique({ where: { bookingId } });

// Returns the saved booking, including its seq.
export const createBooking = (booking, db = prisma) => db.booking.create({ data: booking });

export const updateBookingStatus = (bookingId, status, db = prisma) =>
  db.booking.update({ where: { bookingId }, data: { status } });

// The member's booked or waitlisted entry in this class, if any.
export const findActiveBooking = (classId, memberId, db = prisma) =>
  db.booking.findFirst({ where: { classId, memberId, status: { in: ['booked', 'waitlisted'] } } });

export const countBookedSeats = (classId, db = prisma) => db.booking.count({ where: { classId, status: 'booked' } });

// Waitlist position = how many waitlisted entries in the class were accepted at or before this one.
// It is computed, never stored, so positions are always 1, 2, 3 ... with no gaps.
export const countWaitlistUpTo = (classId, seq, db = prisma) =>
  db.booking.count({ where: { classId, status: 'waitlisted', seq: { lte: seq } } });

// [{ bookingId, memberId }] in first-come-first-served order.
export const findWaitlist = (classId, db = prisma) =>
  db.booking.findMany({
    where: { classId, status: 'waitlisted' },
    orderBy: { seq: 'asc' },
    select: { bookingId: true, memberId: true },
  });

export const findBookedMemberIds = async (classId, db = prisma) => {
  const booked = await db.booking.findMany({
    where: { classId, status: 'booked' },
    orderBy: { seq: 'asc' },
    select: { memberId: true },
  });
  return booked.map((booking) => booking.memberId);
};

export const deleteAllBookings = (db = prisma) => db.booking.deleteMany();
