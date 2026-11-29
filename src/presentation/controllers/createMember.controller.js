import { ValidateCreateMember } from '../validators/createMember.validator.js';
import { createMemberService } from '../../services/createMember.service.js';

export async function createMember(req, res) {
  new ValidateCreateMember(req.body);
  const { id, name, membership_expires_at } = req.body;

  const member = await createMemberService({ id, name, membershipExpiresAt: membership_expires_at });
  res.status(201).json(member);
}
