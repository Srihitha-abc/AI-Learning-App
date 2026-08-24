import express from 'express';
import { getUsers, updateUser, deleteUser, getPlatformAnalytics } from '../controllers/adminController.js';
import auth from '../middleware/auth.js';
import roleCheck from '../middleware/roleCheck.js';

const router = express.Router();

router.get('/users', auth, roleCheck('admin'), getUsers);
router.put('/users/:id', auth, roleCheck('admin'), updateUser);
router.delete('/users/:id', auth, roleCheck('admin'), deleteUser);
router.get('/analytics', auth, roleCheck('admin'), getPlatformAnalytics);

export default router;
