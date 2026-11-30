import express from 'express';
import { createClass } from '../controllers/createClass.controller.js';
import { getClass } from '../controllers/getClass.controller.js';

const router = express.Router();

router.post('/classes', createClass);
router.get('/classes/:id', getClass);

export default router;
