import express from 'express';
import { runCode, submitCode, getSubmissionHistory } from '../controllers/codingController.js';
import auth from '../middleware/auth.js';

const router = express.Router();

router.post('/run', auth, runCode);
router.post('/submit', auth, submitCode);
router.get('/history', auth, getSubmissionHistory);

export default router;
