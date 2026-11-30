import { transaction } from '../infrastructure/database.js';
import { deleteAllKeys } from '../infrastructure/repositories/idempotencyKey.repo.js';
import { deleteAllBookings } from '../infrastructure/repositories/booking.repo.js';
import { deleteAllClasses } from '../infrastructure/repositories/class.repo.js';
import { deleteAllMembers } from '../infrastructure/repositories/member.repo.js';

// Deletes all data in one transaction. Bookings go before classes and members because they point at them.
export function resetDataService() {
  return transaction(async (tx) => {
    await deleteAllKeys(tx);
    await deleteAllBookings(tx);
    await deleteAllClasses(tx);
    await deleteAllMembers(tx);
  });
}
