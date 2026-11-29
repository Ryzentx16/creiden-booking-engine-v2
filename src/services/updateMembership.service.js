import { transaction } from '../infrastructure/database.js';
import { findMemberById, updateMembershipExpiry } from '../infrastructure/repositories/member.repo.js';
import { MemberNotFoundError } from '../shared/errors/service.error.js';

export function updateMembershipService(memberId, membershipExpiresAt) {
  return transaction(async (tx) => {
    if (!(await findMemberById(memberId, tx))) throw new MemberNotFoundError(memberId);

    const member = await updateMembershipExpiry(memberId, membershipExpiresAt, tx);
    return { id: member.id, name: member.name, membership_expires_at: member.membershipExpiresAt };
  });
}
