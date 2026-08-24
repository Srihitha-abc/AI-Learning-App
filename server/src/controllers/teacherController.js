import Course from '../models/Course.js';
import Quiz from '../models/Quiz.js';
import MockTest from '../models/MockTest.js';
import User from '../models/User.js';
import QuizAttempt from '../models/QuizAttempt.js';
import { generateQuizQuestions } from '../utils/aiHelper.js';

export const getCourses = async (req, res) => {
  try {
    const courses = await Course.find({ createdBy: req.user.id }).sort({ createdAt: -1 });
    res.json(courses);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

export const createCourse = async (req, res) => {
  try {
    const { title, description, subject, difficulty, topics } = req.body;
    const course = await Course.create({
      title,
      description,
      subject,
      difficulty,
      topics: topics || [],
      createdBy: req.user.id,
    });
    res.status(201).json(course);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

export const updateCourse = async (req, res) => {
  try {
    const course = await Course.findOneAndUpdate(
      { _id: req.params.id, createdBy: req.user.id },
      req.body,
      { new: true }
    );
    if (!course) return res.status(404).json({ message: 'Course not found' });
    res.json(course);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

export const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findOneAndDelete({ _id: req.params.id, createdBy: req.user.id });
    if (!course) return res.status(404).json({ message: 'Course not found' });
    res.json({ message: 'Course deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

export const createQuiz = async (req, res) => {
  try {
    const { title, subject, topic, difficulty, questions } = req.body;
    const quiz = await Quiz.create({
      title,
      subject,
      topic,
      difficulty,
      questions,
      createdBy: req.user.id,
      totalQuestions: questions.length,
    });
    res.status(201).json(quiz);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

export const generateQuiz = async (req, res) => {
  try {
    const { subject, topic, difficulty, count } = req.body;
    const questions = await generateQuizQuestions(subject, topic, difficulty || 'medium', count || 5);
    res.json({ questions });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Quiz generation error' });
  }
};

export const getStudentPerformance = async (req, res) => {
  try {
    const students = await User.find({ role: 'student' }).select('-password').limit(50);
    const quizAttempts = await QuizAttempt.find().populate('user', 'name email');

    const performanceMap = {};
    students.forEach(s => {
      performanceMap[s._id] = {
        user: s,
        quizAttempts: 0,
        avgScore: 0,
        totalScore: 0,
      };
    });

    quizAttempts.forEach(a => {
      const uid = a.user._id?.toString() || a.user.toString();
      if (performanceMap[uid]) {
        performanceMap[uid].quizAttempts++;
        performanceMap[uid].totalScore += a.percentage;
      }
    });

    const performance = Object.values(performanceMap).map(p => ({
      ...p,
      avgScore: p.quizAttempts > 0 ? Math.round(p.totalScore / p.quizAttempts) : 0,
    }));

    res.json(performance);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

export const createMockTest = async (req, res) => {
  try {
    const { title, subject, topic, difficulty, duration, questions } = req.body;
    const test = await MockTest.create({
      title,
      subject,
      topic,
      difficulty,
      duration: duration || 30,
      questions,
      createdBy: req.user.id,
      totalQuestions: questions.length,
      totalMarks: questions.reduce((sum, q) => sum + (q.marks || 1), 0),
    });
    res.status(201).json(test);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};
