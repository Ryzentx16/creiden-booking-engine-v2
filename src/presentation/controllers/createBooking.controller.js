import { ValidateCreateBooking } from '../validators/createBooking.validator.js';
import { createBookingService } from '../../services/createBooking.service.js';

export async function createBooking(req, res) {
  const idempotencyKey = req.get('Idempotency-Key');
  new ValidateCreateBooking(idempotencyKey, req.body);

  const { replayed, booking } = await createBookingService(idempotencyKey, req.params.classId, req.body.member_id);
  // 201 for a new booking, 200 when the same Idempotency-Key is sent again.
  res.status(replayed ? 200 : 201).json(booking);
}
