import { PrismaClient } from '@prisma/client';

// One database connection. SQLite allows only one writer at a time anyway, and with several connections
// concurrent transactions block each other on SQLite's lock until they time out.
const url = process.env.DATABASE_URL;
const singleConnectionUrl = `${url}${url?.includes('?') ? '&' : '?'}connection_limit=1`;

export const prisma = new PrismaClient({ datasourceUrl: singleConnectionUrl });

// HOW RACE CONDITIONS ARE PREVENTED
// Prisma runs our code asynchronously, so without care two booking requests could both read "1 seat left"
// before either of them writes. So every service runs its database work through transaction():
//   - one queue: the next transaction starts only after the previous one has committed or rolled back,
//     so "count the seats, then insert" can never interleave with another request;
//   - prisma.$transaction(): all or nothing. If the callback throws, everything it wrote is rolled back.
// Reads go through the queue too, so they always see a consistent snapshot (booked_count, the booked list and
// the waitlist always agree). Each transaction takes a few milliseconds, so the queue moves fast.
let queue = Promise.resolve();

export function transaction(callback) {
  const result = queue.then(() => prisma.$transaction(callback));
  queue = result.catch(() => {}); // a failed transaction must not block the ones waiting behind it
  return result;
}
