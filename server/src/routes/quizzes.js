import express from 'express';
import { createQuiz, getQuizzes, getQuizById, submitQuiz } from '../controllers/quizController.js';
import auth from '../middleware/auth.js';
import roleCheck from '../middleware/roleCheck.js';

const router = express.Router();

router.get('/', auth, getQuizzes);
router.post('/', auth, roleCheck('teacher', 'admin'), createQuiz);
router.get('/:id', auth, getQuizById);
router.post('/:id/submit', auth, submitQuiz);

export default router;
