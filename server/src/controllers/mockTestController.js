import MockTest from '../models/MockTest.js';
import MockTestAttempt from '../models/MockTestAttempt.js';
import User from '../models/User.js';
import LearningProgress from '../models/LearningProgress.js';
import { generateQuizQuestions } from '../utils/aiHelper.js';

export const getMockTests = async (req, res) => {
  try {
    const { subject, difficulty } = req.query;
    const filter = { isPublished: true };
    if (subject) filter.subject = subject;
    if (difficulty) filter.difficulty = difficulty;
    const tests = await MockTest.find(filter)
      .select('-questions.correctAnswer')
      .sort({ createdAt: -1 });
    res.json(tests);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

export const getMockTestById = async (req, res) => {
  try {
    const test = await MockTest.findById(req.params.id);
    if (!test) return res.status(404).json({ message: 'Mock test not found' });
    const testData = test.toObject();
    testData.questions = testData.questions.map(q => ({ ...q, correctAnswer: undefined }));
    res.json(testData);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

export const createMockTest = async (req, res) => {
  try {
    const { title, subject, topic, difficulty, duration, questions, isAIGenerated } = req.body;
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
      isAIGenerated,
    });
    res.status(201).json(test);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

export const generateMockTest = async (req, res) => {
  try {
    const { subject, topic, difficulty, count, duration } = req.body;
    const questions = await generateQuizQuestions(subject, topic, difficulty || 'medium', count || 20);

    const test = await MockTest.create({
      title: `AI Mock Test: ${subject} - ${topic || 'General'}`,
      subject,
      topic,
      difficulty,
      duration: duration || 30,
      questions,
      createdBy: req.user.id,
      totalQuestions: questions.length,
      totalMarks: questions.length,
      isAIGenerated: true,
    });

    res.status(201).json(test);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Test generation error' });
  }
};

export const submitMockTest = async (req, res) => {
  try {
    const { answers, timeTaken } = req.body;
    const test = await MockTest.findById(req.params.id);
    if (!test) return res.status(404).json({ message: 'Mock test not found' });

    let correctAnswers = 0;
    let incorrectAnswers = 0;
    let unattempted = 0;
    let score = 0;

    const processedAnswers = answers.map((a, idx) => {
      const question = test.questions[idx];
      if (!a.answer || a.answer.trim() === '') {
        unattempted++;
        return { questionIndex: idx, answer: '', isCorrect: false, markedForReview: a.markedForReview || false };
      }
      const isCorrect = question && a.answer === question.correctAnswer;
      if (isCorrect) {
        correctAnswers++;
        score += question.marks || 1;
      } else {
        incorrectAnswers++;
      }
      return { questionIndex: idx, answer: a.answer, isCorrect, markedForReview: a.markedForReview || false };
    });

    const totalMarks = test.totalMarks || test.questions.length;
    const percentage = Math.round((score / totalMarks) * 100);

    const attempt = await MockTestAttempt.create({
      user: req.user.id,
      mockTest: test._id,
      answers: processedAnswers,
      score,
      totalMarks,
      percentage,
      correctAnswers,
      incorrectAnswers,
      unattempted,
      timeTaken: timeTaken || 0,
      subject: test.subject,
      topic: test.topic,
      difficulty: test.difficulty,
    });

    // Update user XP
    const user = await User.findById(req.user.id);
    const xpGained = correctAnswers * 15;
    user.addXP(xpGained);
    await user.save();

    // Topic performance
    const topicPerformance = [];
    if (test.topic) {
      const progress = await LearningProgress.findOneAndUpdate(
        { user: req.user.id, subject: test.subject, topic: test.topic },
        {
          $inc: { mockTestAttempts: 1, mockTestScore: correctAnswers },
          $set: { lastPracticed: new Date() },
        },
        { upsert: true, new: true }
      );
      const total = correctAnswers + incorrectAnswers;
      progress.skillLevel = Math.min(100, Math.round(((progress.quizScore + progress.practiceScore + progress.mockTestScore) / Math.max(1, (progress.quizAttempts + progress.practiceAttempts + progress.mockTestAttempts) * total)) * 100));
      progress.isWeak = progress.skillLevel < 40;
      progress.isStrong = progress.skillLevel > 75;
      await progress.save();
      topicPerformance.push({ topic: test.topic, score: correctAnswers, total });
    }

    res.json({
      attempt: {
        score,
        totalMarks,
        percentage,
        correctAnswers,
        incorrectAnswers,
        unattempted,
        timeTaken: timeTaken || 0,
        xpGained,
        topicPerformance,
      },
      questions: test.questions.map((q, idx) => ({
        ...q,
        userAnswer: answers[idx]?.answer,
        isCorrect: processedAnswers[idx].isCorrect,
      })),
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

export const getMockTestHistory = async (req, res) => {
  try {
    const attempts = await MockTestAttempt.find({ user: req.user.id })
      .populate('mockTest', 'title subject')
      .sort({ createdAt: -1 });
    res.json(attempts);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};
