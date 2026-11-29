// Database access for idempotency keys: the saved response for every Idempotency-Key already handled.
import { prisma } from '../database.js';

// Returns the response saved under this key, or null if the key hasn't been used.
export const findSavedResponse = async (key, db = prisma) => {
  const saved = await db.idempotencyKey.findUnique({ where: { key } });
  return saved ? JSON.parse(saved.responseBody) : null;
};

export const saveResponse = (key, response, db = prisma) =>
  db.idempotencyKey.create({ data: { key, responseBody: JSON.stringify(response) } });

export const deleteAllKeys = (db = prisma) => db.idempotencyKey.deleteMany();
