import { transaction } from '../infrastructure/database.js';
import { findMemberById, createMember } from '../infrastructure/repositories/member.repo.js';
import { MemberExistsError } from '../shared/errors/service.error.js';

export function createMemberService({ id, name, membershipExpiresAt }) {
  return transaction(async (tx) => {
    if (await findMemberById(id, tx)) throw new MemberExistsError(id);

    const member = await createMember({ id, name, membershipExpiresAt }, tx);
    return { id: member.id, name: member.name, membership_expires_at: member.membershipExpiresAt };
  });
}
