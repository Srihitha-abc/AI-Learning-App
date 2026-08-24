import Quiz from '../models/Quiz.js';
import QuizAttempt from '../models/QuizAttempt.js';
import User from '../models/User.js';
import LearningProgress from '../models/LearningProgress.js';

export const createQuiz = async (req, res) => {
  try {
    const { title, subject, topic, difficulty, questions, isAIGenerated } = req.body;
    const quiz = await Quiz.create({
      title,
      subject,
      topic,
      difficulty,
      questions,
      createdBy: req.user.id,
      totalQuestions: questions.length,
      isAIGenerated,
    });
    res.status(201).json(quiz);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

export const getQuizzes = async (req, res) => {
  try {
    const { subject, difficulty } = req.query;
    const filter = {};
    if (subject) filter.subject = subject;
    if (difficulty) filter.difficulty = difficulty;
    const quizzes = await Quiz.find(filter).select('-questions.correctAnswer').sort({ createdAt: -1 });
    res.json(quizzes);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

export const getQuizById = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });
    // Don't send correct answers to students
    const quizData = quiz.toObject();
    quizData.questions = quizData.questions.map(q => ({
      ...q,
      correctAnswer: undefined,
    }));
    res.json(quizData);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

export const submitQuiz = async (req, res) => {
  try {
    const { answers, timeTaken } = req.body;
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

    let correctAnswers = 0;
    const processedAnswers = answers.map((a, idx) => {
      const question = quiz.questions[idx];
      const isCorrect = question && a.answer === question.correctAnswer;
      if (isCorrect) correctAnswers++;
      return { questionIndex: idx, answer: a.answer, isCorrect };
    });

    const totalQuestions = quiz.questions.length;
    const percentage = Math.round((correctAnswers / totalQuestions) * 100);

    const attempt = await QuizAttempt.create({
      user: req.user.id,
      quiz: quiz._id,
      answers: processedAnswers,
      score: correctAnswers,
      totalQuestions,
      correctAnswers,
      percentage,
      timeTaken: timeTaken || 0,
      subject: quiz.subject,
      topic: quiz.topic,
      difficulty: quiz.difficulty,
    });

    // Update user XP
    const user = await User.findById(req.user.id);
    const xpGained = correctAnswers * 10;
    user.addXP(xpGained);
    await user.save();

    // Update learning progress
    if (quiz.topic) {
      const progress = await LearningProgress.findOneAndUpdate(
        { user: req.user.id, subject: quiz.subject, topic: quiz.topic },
        {
          $inc: { quizAttempts: 1, quizScore: correctAnswers },
          $set: { lastPracticed: new Date() },
        },
        { upsert: true, new: true }
      );

      const totalScore = progress.quizScore;
      const totalAttempts = progress.quizAttempts;
      progress.skillLevel = Math.min(100, Math.round((totalScore / (totalAttempts * totalQuestions)) * 100));
      progress.isWeak = progress.skillLevel < 40;
      progress.isStrong = progress.skillLevel > 75;
      await progress.save();
    }

    // Check achievements
    const totalQuizzes = await QuizAttempt.countDocuments({ user: req.user.id });
    if (totalQuizzes === 1) {
      const { default: Achievement } = await import('../models/Achievement.js');
      const { default: UserAchievement } = await import('../models/UserAchievement.js');
      const quizMaster = await Achievement.findOne({ title: 'First Quiz Completed' });
      if (quizMaster) {
        await UserAchievement.findOneAndUpdate(
          { user: req.user.id, achievement: quizMaster._id },
          { $setOnInsert: { unlockedAt: new Date() } },
          { upsert: true }
        );
      }
    }

    res.json({
      attempt: {
        score: correctAnswers,
        totalQuestions,
        percentage,
        correctAnswers,
        incorrectAnswers: totalQuestions - correctAnswers,
        timeTaken: timeTaken || 0,
        answers: processedAnswers,
        xpGained,
      },
      questions: quiz.questions.map((q, idx) => ({
        ...q,
        userAnswer: answers[idx]?.answer,
        isCorrect: processedAnswers[idx].isCorrect,
      })),
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};
