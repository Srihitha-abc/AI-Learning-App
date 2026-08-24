import express from 'express';
import { getStudentAnalytics, getTeacherAnalytics } from '../controllers/analyticsController.js';
import auth from '../middleware/auth.js';
import roleCheck from '../middleware/roleCheck.js';

const router = express.Router();

router.get('/student', auth, roleCheck('student'), getStudentAnalytics);
router.get('/teacher', auth, roleCheck('teacher', 'admin'), getTeacherAnalytics);

export default router;
