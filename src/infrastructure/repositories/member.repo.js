// Database access for members. Every function takes an optional `db`: pass the transaction client `tx`
// to run it inside a transaction.
import { prisma } from '../database.js';

export const findMemberById = (id, db = prisma) => db.member.findUnique({ where: { id } });

export const createMember = (member, db = prisma) => db.member.create({ data: member });

export const updateMembershipExpiry = (id, membershipExpiresAt, db = prisma) =>
  db.member.update({ where: { id }, data: { membershipExpiresAt } });

export const deleteAllMembers = (db = prisma) => db.member.deleteMany();
