import PracticeSession from '../models/PracticeSession.js';
import LearningProgress from '../models/LearningProgress.js';
import User from '../models/User.js';
import { generateQuizQuestions } from '../utils/aiHelper.js';

export const startPractice = async (req, res) => {
  try {
    const { subject, topic, difficulty, count } = req.body;

    // Adaptive difficulty: check previous performance
    let adaptiveDifficulty = difficulty || 'medium';
    if (topic) {
      const progress = await LearningProgress.findOne({ user: req.user.id, subject, topic });
      if (progress) {
        if (progress.skillLevel < 30) adaptiveDifficulty = 'easy';
        else if (progress.skillLevel > 70) adaptiveDifficulty = 'hard';
      }
    }

    const questions = await generateQuizQuestions(subject, topic, adaptiveDifficulty, count || 5);

    const session = await PracticeSession.create({
      user: req.user.id,
      subject,
      topic,
      difficulty: adaptiveDifficulty,
      questions,
    });

    // Don't send answers
    const sessionData = session.toObject();
    sessionData.questions = sessionData.questions.map(q => ({ ...q, correctAnswer: undefined }));

    res.json(sessionData);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

export const submitPractice = async (req, res) => {
  try {
    const { answers } = req.body;
    const session = await PracticeSession.findById(req.params.id);
    if (!session) return res.status(404).json({ message: 'Practice session not found' });

    let correctAnswers = 0;
    const processedAnswers = answers.map((a, idx) => {
      const question = session.questions[idx];
      const isCorrect = question && a.answer === question.correctAnswer;
      if (isCorrect) correctAnswers++;
      return { questionIndex: idx, answer: a.answer, isCorrect };
    });

    session.answers = processedAnswers;
    session.score = correctAnswers;
    session.completed = true;
    await session.save();

    // Update user XP
    const user = await User.findById(req.user.id);
    const xpGained = correctAnswers * 5;
    user.addXP(xpGained);
    await user.save();

    // Update learning progress
    const progress = await LearningProgress.findOneAndUpdate(
      { user: req.user.id, subject: session.subject, topic: session.topic || 'General' },
      {
        $inc: { practiceAttempts: 1, practiceScore: correctAnswers },
        $set: { lastPracticed: new Date() },
      },
      { upsert: true, new: true }
    );

    const totalQ = session.questions.length;
    progress.skillLevel = Math.min(100, Math.round(((progress.quizScore + progress.practiceScore) / Math.max(1, (progress.quizAttempts + progress.practiceAttempts) * totalQ)) * 100));
    progress.isWeak = progress.skillLevel < 40;
    progress.isStrong = progress.skillLevel > 75;
    await progress.save();

    // Adaptive response
    let recommendation = '';
    const percentage = Math.round((correctAnswers / totalQ) * 100);
    if (percentage < 50) {
      recommendation = 'Consider reviewing this topic and trying easier questions. Focus on understanding the fundamentals.';
    } else if (percentage < 80) {
      recommendation = 'Good progress! Keep practicing to strengthen your understanding. Try a few more practice sessions.';
    } else {
      recommendation = 'Excellent work! You have a strong grasp of this topic. Try moving to harder questions or a new topic.';
    }

    res.json({
      score: correctAnswers,
      totalQuestions: totalQ,
      percentage,
      xpGained,
      recommendation,
      answers: processedAnswers.map((a, idx) => ({
        ...a,
        question: session.questions[a.questionIndex],
      })),
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

export const getPracticeHistory = async (req, res) => {
  try {
    const sessions = await PracticeSession.find({ user: req.user.id, completed: true })
      .sort({ createdAt: -1 })
      .limit(20);
    res.json(sessions);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};
