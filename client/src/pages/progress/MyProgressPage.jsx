import { useState, useEffect } from 'react';
import api from '../../services/api.js';
import { BarChart3, TrendingUp, Target, Flame, Zap, Trophy, Star, ArrowRight, Calendar, Brain, Code2, ClipboardCheck, Layers } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import toast from 'react-hot-toast';

export default function MyProgressPage() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getStudentAnalytics()
      .then(data => { setAnalytics(data); setLoading(false); })
      .catch(() => { setLoading(false); toast.error('Failed to load analytics'); });
  }, []);

  if (loading) return (
    <div className="space-y-6">
      {[...Array(3)].map((_, i) => <div key={i} className="h-48 bg-gray-200 rounded-2xl animate-pulse" />)}
    </div>
  );

  const o = analytics?.overview || {};

  return (
    <div className="space-y-6">
      <div className="mb-2">
        <h1 className="text-2xl font-bold text-gray-900">My Progress</h1>
        <p className="text-gray-600">Track your learning journey and performance</p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { icon: Brain, label: 'Quizzes', value: o.totalQuizzes || 0, sub: `Avg: ${o.avgQuizScore || 0}%`, color: 'bg-purple-50 text-purple-600' },
          { icon: ClipboardCheck, label: 'Mock Tests', value: o.totalMockTests || 0, sub: `Avg: ${o.avgMockScore || 0}%`, color: 'bg-blue-50 text-blue-600' },
          { icon: Code2, label: 'Coding', value: o.totalCodingSubmissions || 0, sub: 'Submissions', color: 'bg-cyan-50 text-cyan-600' },
          { icon: Layers, label: 'Flashcards', value: o.masteredFlashcards || 0, sub: `of ${o.totalFlashcards || 0} mastered`, color: 'bg-orange-50 text-orange-600' },
        ].map((card, i) => (
          <div key={i} className="card p-5">
            <div className={`w-10 h-10 ${card.color} rounded-xl flex items-center justify-center mb-3`}>
              <card.icon className="w-5 h-5" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{card.value}</p>
            <p className="text-xs text-gray-500">{card.sub}</p>
          </div>
        ))}
      </div>

      {/* Streak & XP */}
      <div className="grid grid-cols-3 gap-4">
        <div className="card p-5 text-center">
          <Flame className="w-8 h-8 text-orange-500 mx-auto mb-2" />
          <p className="text-2xl font-bold text-gray-900">{o.streak || 0}</p>
          <p className="text-xs text-gray-500">Current Streak</p>
        </div>
        <div className="card p-5 text-center">
          <Zap className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
          <p className="text-2xl font-bold text-gray-900">{o.xp || 0}</p>
          <p className="text-xs text-gray-500">Total XP</p>
        </div>
        <div className="card p-5 text-center">
          <Trophy className="w-8 h-8 text-purple-500 mx-auto mb-2" />
          <p className="text-2xl font-bold text-gray-900">Level {o.level || 1}</p>
          <p className="text-xs text-gray-500">Current Level</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Weekly Activity Chart */}
        {analytics?.weeklyActivity && (
          <div className="card p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Weekly Activity</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={analytics.weeklyActivity}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="day" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Bar dataKey="quizzes" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Quizzes" />
                <Bar dataKey="practice" fill="#22c55e" radius={[4, 4, 0, 0]} name="Practice" />
                <Bar dataKey="coding" fill="#06b6d4" radius={[4, 4, 0, 0]} name="Coding" />
                <Bar dataKey="mockTests" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Mock Tests" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Score Trend */}
        {analytics?.scoreTrend?.length > 0 && (
          <div className="card p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Score Trend</h3>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={analytics.scoreTrend.map(s => ({ date: new Date(s.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), score: s.score }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" fontSize={12} />
                <YAxis domain={[0, 100]} fontSize={12} />
                <Tooltip />
                <Line type="monotone" dataKey="score" stroke="#3b82f6" strokeWidth={2} dot={{ fill: '#3b82f6' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Topic Performance Radar */}
        {analytics?.topicPerformance?.length > 0 && (
          <div className="card p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Topic Performance</h3>
            <ResponsiveContainer width="100%" height={280}>
              <RadarChart data={analytics.topicPerformance}>
                <PolarGrid />
                <PolarAngleAxis dataKey="topic" fontSize={11} />
                <PolarRadiusAxis domain={[0, 100]} fontSize={10} />
                <Radar name="Skill Level" dataKey="skillLevel" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Strong & Weak Topics */}
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Topic Analysis</h3>
          {analytics?.strongTopics?.length > 0 && (
            <div className="mb-4">
              <p className="text-xs font-medium text-green-600 uppercase tracking-wide mb-2">💪 Strong Topics</p>
              <div className="space-y-2">
                {analytics.strongTopics.map((t, i) => (
                  <div key={i} className="flex items-center justify-between p-2 bg-green-50 rounded-lg">
                    <span className="text-sm text-gray-700">{t.topic} <span className="text-xs text-gray-400">({t.subject})</span></span>
                    <span className="text-sm font-bold text-green-600">{t.skillLevel}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          {analytics?.weakTopics?.length > 0 && (
            <div>
              <p className="text-xs font-medium text-red-600 uppercase tracking-wide mb-2">🎯 Needs Improvement</p>
              <div className="space-y-2">
                {analytics.weakTopics.map((t, i) => (
                  <div key={i} className="flex items-center justify-between p-2 bg-red-50 rounded-lg">
                    <span className="text-sm text-gray-700">{t.topic} <span className="text-xs text-gray-400">({t.subject})</span></span>
                    <span className="text-sm font-bold text-red-600">{t.skillLevel}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          {(!analytics?.strongTopics?.length && !analytics?.weakTopics?.length) && (
            <p className="text-sm text-gray-500 text-center py-4">Complete more activities to see topic analysis</p>
          )}
        </div>
      </div>

      {/* Recommendations */}
      {analytics?.recommendations?.length > 0 && (
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Star className="w-5 h-5 text-yellow-500" /> Recommended For You
          </h3>
          <div className="grid sm:grid-cols-2 gap-3">
            {analytics.recommendations.map((rec, i) => (
              <div key={i} className="flex items-start gap-3 p-3 bg-primary-50 rounded-xl">
                <ArrowRight className="w-4 h-4 text-primary-600 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-gray-700">{rec}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Achievements */}
      {analytics?.achievements?.length > 0 && (
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-yellow-500" /> Achievements
          </h3>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            {analytics.achievements.map((a, i) => (
              <div key={i} className="text-center p-4 bg-gray-50 rounded-xl">
                <span className="text-3xl block mb-2">{a.icon}</span>
                <p className="text-sm font-medium text-gray-900">{a.title}</p>
                <p className="text-xs text-gray-500">{a.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
