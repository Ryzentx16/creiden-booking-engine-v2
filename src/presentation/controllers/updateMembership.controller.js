import { ValidateUpdateMembership } from '../validators/updateMembership.validator.js';
import { updateMembershipService } from '../../services/updateMembership.service.js';

export async function updateMembership(req, res) {
  new ValidateUpdateMembership(req.body);

  const member = await updateMembershipService(req.params.id, req.body.membership_expires_at);
  res.status(200).json(member);
}
