import express from 'express';
import { createMember } from '../controllers/createMember.controller.js';
import { updateMembership } from '../controllers/updateMembership.controller.js';

const router = express.Router();

router.post('/members', createMember);
router.patch('/members/:id', updateMembership);

export default router;
