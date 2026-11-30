import express from 'express';
import { resetData } from '../controllers/resetData.controller.js';

const router = express.Router();

router.post('/admin/reset', resetData);

export default router;
