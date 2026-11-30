import express from 'express';
import { createBooking } from '../controllers/createBooking.controller.js';
import { cancelBooking } from '../controllers/cancelBooking.controller.js';
import { getBooking } from '../controllers/getBooking.controller.js';

const router = express.Router();

router.post('/classes/:classId/bookings', createBooking);
router.delete('/bookings/:id', cancelBooking);
router.get('/bookings/:id', getBooking);

export default router;
