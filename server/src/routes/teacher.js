import express from 'express';
import { getCourses, createCourse, updateCourse, deleteCourse, createQuiz, generateQuiz, getStudentPerformance, createMockTest } from '../controllers/teacherController.js';
import auth from '../middleware/auth.js';
import roleCheck from '../middleware/roleCheck.js';

const router = express.Router();

router.get('/courses', auth, roleCheck('teacher', 'admin'), getCourses);
router.post('/courses', auth, roleCheck('teacher'), createCourse);
router.put('/courses/:id', auth, roleCheck('teacher'), updateCourse);
router.delete('/courses/:id', auth, roleCheck('teacher'), deleteCourse);
router.post('/quizzes', auth, roleCheck('teacher'), createQuiz);
router.post('/generate-quiz', auth, roleCheck('teacher'), generateQuiz);
router.get('/students', auth, roleCheck('teacher'), getStudentPerformance);
router.post('/mock-tests', auth, roleCheck('teacher'), createMockTest);

export default router;
