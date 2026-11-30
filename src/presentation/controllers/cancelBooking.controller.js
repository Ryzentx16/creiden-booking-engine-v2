import { cancelBookingService } from '../../services/cancelBooking.service.js';

export async function cancelBooking(req, res) {
  const result = await cancelBookingService(req.params.id);
  res.status(200).json(result);
}
