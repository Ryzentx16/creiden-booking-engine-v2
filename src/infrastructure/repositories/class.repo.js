// Database access for gym classes. Every function takes an optional `db`: pass the transaction client `tx`
// to run it inside a transaction.
import { prisma } from '../database.js';

export const findClassById = (id, db = prisma) => db.gymClass.findUnique({ where: { id } });

export const createClass = (gymClass, db = prisma) => db.gymClass.create({ data: gymClass });

export const deleteAllClasses = (db = prisma) => db.gymClass.deleteMany();
