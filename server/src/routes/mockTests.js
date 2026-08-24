import express from 'express';
import { getMockTests, getMockTestById, createMockTest, generateMockTest, submitMockTest, getMockTestHistory } from '../controllers/mockTestController.js';
import auth from '../middleware/auth.js';
import roleCheck from '../middleware/roleCheck.js';

const router = express.Router();

router.get('/', auth, getMockTests);
router.get('/history', auth, getMockTestHistory);
router.post('/', auth, roleCheck('teacher', 'admin'), createMockTest);
router.post('/generate', auth, roleCheck('teacher', 'admin'), generateMockTest);
router.get('/:id', auth, getMockTestById);
router.post('/:id/submit', auth, submitMockTest);

export default router;
