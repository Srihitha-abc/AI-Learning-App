import express from 'express';
import { startPractice, submitPractice, getPracticeHistory } from '../controllers/practiceController.js';
import auth from '../middleware/auth.js';

const router = express.Router();

router.post('/start', auth, startPractice);
router.post('/:id/submit', auth, submitPractice);
router.get('/history', auth, getPracticeHistory);

export default router;
