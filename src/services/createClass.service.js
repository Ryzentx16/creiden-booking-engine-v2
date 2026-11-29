import { transaction } from '../infrastructure/database.js';
import { findClassById, createClass } from '../infrastructure/repositories/class.repo.js';
import { ClassExistsError } from '../shared/errors/service.error.js';

export function createClassService({ id, name, capacity, startsAt }) {
  return transaction(async (tx) => {
    if (await findClassById(id, tx)) throw new ClassExistsError(id);

    const gymClass = await createClass({ id, name, capacity, startsAt }, tx);
    return { id: gymClass.id, name: gymClass.name, capacity: gymClass.capacity, starts_at: gymClass.startsAt };
  });
}
