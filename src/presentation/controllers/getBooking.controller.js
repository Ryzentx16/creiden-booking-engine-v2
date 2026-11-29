import { getBookingService } from '../../services/getBooking.service.js';

export async function getBooking(req, res) {
  const booking = await getBookingService(req.params.id);
  res.status(200).json(booking);
}
