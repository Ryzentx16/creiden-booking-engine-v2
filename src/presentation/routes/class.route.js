import express from 'express';
import { createClass } from '../controllers/createClass.controller.js';

const router = express.Router();

router.post('/classes', createClass);

export default router;
