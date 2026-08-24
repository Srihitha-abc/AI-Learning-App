import User from '../models/User.js';
import Course from '../models/Course.js';
import Quiz from '../models/Quiz.js';
import MockTest from '../models/MockTest.js';
import QuizAttempt from '../models/QuizAttempt.js';
import CodingSubmission from '../models/CodingSubmission.js';

export const getUsers = async (req, res) => {
  try {
    const { role, search, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const total = await User.countDocuments(filter);
    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({ users, total, page: parseInt(page), totalPages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

export const updateUser = async (req, res) => {
  try {
    const { role, isActive } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (role) user.role = role;
    if (isActive !== undefined) user.isActive = isActive;
    await user.save();

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

export const deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

export const getPlatformAnalytics = async (req, res) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalTeachers = await User.countDocuments({ role: 'teacher' });
    const totalAdmins = await User.countDocuments({ role: 'admin' });
    const activeUsers = await User.countDocuments({
      lastActive: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
    });

    const totalCourses = await Course.countDocuments();
    const totalQuizzes = await Quiz.countDocuments();
    const totalMockTests = await MockTest.countDocuments();
    const totalQuizAttempts = await QuizAttempt.countDocuments();
    const totalCodingSubmissions = await CodingSubmission.countDocuments();

    // Daily active users (last 7 days)
    const dailyActive = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dayStart = new Date(date.setHours(0, 0, 0, 0));
      const dayEnd = new Date(date.setHours(23, 59, 59, 999));

      const count = await User.countDocuments({
        lastActive: { $gte: dayStart, $lte: dayEnd },
      });

      dailyActive.push({
        day: dayStart.toLocaleDateString('en-US', { weekday: 'short' }),
        users: count,
      });
    }

    res.json({
      totalStudents,
      totalTeachers,
      totalAdmins,
      activeUsers,
      totalCourses,
      totalQuizzes,
      totalMockTests,
      totalQuizAttempts,
      totalCodingSubmissions,
      dailyActive,
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};
