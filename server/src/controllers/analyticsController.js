import QuizAttempt from '../models/QuizAttempt.js';
import PracticeSession from '../models/PracticeSession.js';
import MockTestAttempt from '../models/MockTestAttempt.js';
import CodingSubmission from '../models/CodingSubmission.js';
import LearningProgress from '../models/LearningProgress.js';
import Flashcard from '../models/Flashcard.js';
import User from '../models/User.js';
import UserAchievement from '../models/UserAchievement.js';

export const getStudentAnalytics = async (req, res) => {
  try {
    const userId = req.user.id;

    // Quiz stats
    const quizAttempts = await QuizAttempt.find({ user: userId });
    const totalQuizzes = quizAttempts.length;
    const avgQuizScore = totalQuizzes > 0
      ? Math.round(quizAttempts.reduce((sum, a) => sum + a.percentage, 0) / totalQuizzes)
      : 0;

    // Practice stats
    const practiceSessions = await PracticeSession.find({ user: userId, completed: true });
    const totalPracticeSessions = practiceSessions.length;

    // Mock test stats
    const mockTestAttempts = await MockTestAttempt.find({ user: userId });
    const totalMockTests = mockTestAttempts.length;
    const avgMockScore = totalMockTests > 0
      ? Math.round(mockTestAttempts.reduce((sum, a) => sum + a.percentage, 0) / totalMockTests)
      : 0;

    // Coding stats
    const codingSubmissions = await CodingSubmission.find({ user: userId });
    const totalCodingSubmissions = codingSubmissions.length;
    const successfulSubmissions = codingSubmissions.filter(s => s.status === 'accepted').length;

    // Flashcard stats
    const flashcardDecks = await Flashcard.find({ user: userId });
    const totalFlashcards = flashcardDecks.reduce((sum, d) => sum + d.totalCards, 0);
    const masteredFlashcards = flashcardDecks.reduce((sum, d) =>
      sum + d.cards.filter(c => c.mastered).length, 0);

    // Learning progress
    const progress = await LearningProgress.find({ user: userId });
    const strongTopics = progress.filter(p => p.isStrong).map(p => ({ subject: p.subject, topic: p.topic, skillLevel: p.skillLevel }));
    const weakTopics = progress.filter(p => p.isWeak).map(p => ({ subject: p.subject, topic: p.topic, skillLevel: p.skillLevel }));
    const completedTopics = progress.filter(p => p.skillLevel >= 80).length;

    // Weekly activity (last 7 days)
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    const weeklyActivity = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dayStart = new Date(date.setHours(0, 0, 0, 0));
      const dayEnd = new Date(date.setHours(23, 59, 59, 999));

      const quizCount = quizAttempts.filter(a => a.createdAt >= dayStart && a.createdAt <= dayEnd).length;
      const practiceCount = practiceSessions.filter(s => s.createdAt >= dayStart && s.createdAt <= dayEnd).length;
      const mockCount = mockTestAttempts.filter(a => a.createdAt >= dayStart && a.createdAt <= dayEnd).length;
      const codeCount = codingSubmissions.filter(s => s.createdAt >= dayStart && s.createdAt <= dayEnd).length;

      weeklyActivity.push({
        day: dayStart.toLocaleDateString('en-US', { weekday: 'short' }),
        quizzes: quizCount,
        practice: practiceCount,
        mockTests: mockCount,
        coding: codeCount,
        total: quizCount + practiceCount + mockCount + codeCount,
      });
    }

    // Score trends (last 10 attempts)
    const scoreTrend = quizAttempts.slice(-10).map(a => ({
      date: a.createdAt,
      score: a.percentage,
    }));

    const accuracyTrend = mockTestAttempts.slice(-10).map(a => ({
      date: a.createdAt,
      accuracy: a.percentage,
    }));

    // Topic performance for radar chart
    const topicPerformance = progress.map(p => ({
      topic: p.topic,
      skillLevel: p.skillLevel,
    }));

    // User info
    const user = await User.findById(userId);

    // Achievements
    const achievements = await UserAchievement.find({ user: userId })
      .populate('achievement');

    // Recommendations
    const recommendations = [];
    if (weakTopics.length > 0) {
      weakTopics.forEach(wt => {
        recommendations.push(`Review ${wt.topic} - your skill level is ${wt.skillLevel}%`);
        recommendations.push(`Attempt 5 practice questions on ${wt.topic}`);
      });
    }
    if (strongTopics.length > 0) {
      recommendations.push(`Great job on ${strongTopics[0].topic}! Try a harder difficulty level.`);
    }
    if (totalQuizzes === 0) {
      recommendations.push('Start with a quiz to measure your knowledge');
    }
    if (totalCodingSubmissions === 0) {
      recommendations.push('Try your first coding challenge in the Coding Lab');
    }
    if (recommendations.length === 0) {
      recommendations.push('Keep up the great work! Try exploring new topics.');
    }

    // Daily challenges
    const dailyChallenges = [
      { id: 1, title: 'Complete a Quiz', target: 1, current: totalQuizzes > 0 ? 1 : 0, xpReward: 25 },
      { id: 2, title: 'Solve a Coding Problem', target: 1, current: totalCodingSubmissions > 0 ? 1 : 0, xpReward: 30 },
      { id: 3, title: 'Review Flashcards', target: 10, current: Math.min(masteredFlashcards, 10), xpReward: 20 },
    ];

    res.json({
      overview: {
        totalQuizzes,
        totalPracticeSessions,
        totalMockTests,
        totalCodingSubmissions,
        avgQuizScore,
        avgMockScore,
        totalFlashcards,
        masteredFlashcards,
        completedTopics,
        xp: user.xp,
        level: user.level,
        streak: user.streak,
        longestStreak: user.longestStreak,
      },
      strongTopics,
      weakTopics,
      weeklyActivity,
      scoreTrend,
      accuracyTrend,
      topicPerformance,
      achievements: achievements.map(a => a.achievement),
      recommendations,
      dailyChallenges,
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

export const getTeacherAnalytics = async (req, res) => {
  try {
    const students = await User.find({ role: 'student' });
    const totalStudents = students.length;

    const quizAttempts = await QuizAttempt.find();
    const mockTestAttempts = await MockTestAttempt.find();

    const avgScore = quizAttempts.length > 0
      ? Math.round(quizAttempts.reduce((sum, a) => sum + a.percentage, 0) / quizAttempts.length)
      : 0;

    const activeStudents = await User.countDocuments({
      role: 'student',
      lastActive: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
    });

    res.json({
      totalStudents,
      activeStudents,
      totalQuizzes: quizAttempts.length,
      totalMockTests: mockTestAttempts.length,
      averageScore: avgScore,
      recentAttempts: quizAttempts.slice(-20).reverse(),
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};
