import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import api from '../../services/api.js';
import { Flame, Zap, Target, Trophy, Brain, Code2, ClipboardCheck, ArrowRight, TrendingUp, TrendingDown, Star, Clock } from 'lucide-react';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getStudentAnalytics()
      .then(data => { setAnalytics(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="space-y-6">
      <div className="h-32 bg-gray-200 rounded-2xl animate-pulse" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <div key={i} className="h-24 bg-gray-200 rounded-xl animate-pulse" />)}
      </div>
      <div className="h-64 bg-gray-200 rounded-xl animate-pulse" />
    </div>
  );

  const o = analytics?.overview || {};

  const quickLinks = [
    { to: '/tutor', icon: '💬', label: 'AI Tutor', desc: 'Ask a question' },
    { to: '/quiz', icon: '🧠', label: 'Quiz', desc: 'Test yourself' },
    { to: '/coding', icon: '💻', label: 'Coding Lab', desc: 'Write code' },
    { to: '/documents', icon: '📄', label: 'Documents', desc: 'Upload & learn' },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-2xl p-6 md:p-8 text-white">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold mb-2">Welcome back, {user?.name?.split(' ')[0]} 👋</h1>
            <p className="text-primary-100">Keep up the great work! You're making amazing progress.</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="bg-white/10 backdrop-blur rounded-xl px-5 py-3 text-center">
              <div className="flex items-center gap-1.5 text-orange-300 mb-1">
                <Flame className="w-5 h-5" />
                <span className="text-2xl font-bold">{o.streak || 0}</span>
              </div>
              <p className="text-xs text-primary-200">Day Streak</p>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-xl px-5 py-3 text-center">
              <div className="flex items-center gap-1.5 text-yellow-300 mb-1">
                <Zap className="w-5 h-5" />
                <span className="text-2xl font-bold">{o.xp || 0}</span>
              </div>
              <p className="text-xs text-primary-200">Total XP</p>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-xl px-5 py-3 text-center">
              <div className="text-2xl font-bold text-accent-300 mb-1">Lv.{o.level || 1}</div>
              <p className="text-xs text-primary-200">Level</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {quickLinks.map((link, i) => (
          <Link key={i} to={link.to} className="card-hover p-4 flex items-center gap-3">
            <span className="text-2xl">{link.icon}</span>
            <div>
              <p className="font-medium text-gray-900 text-sm">{link.label}</p>
              <p className="text-xs text-gray-500">{link.desc}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Quizzes Taken', value: o.totalQuizzes || 0, icon: Brain, color: 'text-purple-600 bg-purple-50' },
          { label: 'Avg Quiz Score', value: `${o.avgQuizScore || 0}%`, icon: Target, color: 'text-green-600 bg-green-50' },
          { label: 'Mock Tests', value: o.totalMockTests || 0, icon: ClipboardCheck, color: 'text-blue-600 bg-blue-50' },
          { label: 'Code Submissions', value: o.totalCodingSubmissions || 0, icon: Code2, color: 'text-cyan-600 bg-cyan-50' },
        ].map((stat, i) => (
          <div key={i} className="card p-4">
            <div className={`w-10 h-10 ${stat.color} rounded-xl flex items-center justify-center mb-3`}>
              <stat.icon className="w-5 h-5" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            <p className="text-sm text-gray-500">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Strong & Weak Topics */}
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Topic Performance</h3>
          {analytics?.strongTopics?.length > 0 && (
            <div className="mb-4">
              <p className="text-xs font-medium text-green-600 uppercase tracking-wide mb-2 flex items-center gap-1">
                <TrendingUp className="w-3 h-3" /> Strong Topics
              </p>
              <div className="space-y-2">
                {analytics.strongTopics.slice(0, 3).map((t, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">{t.topic}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-24 h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-green-500 rounded-full" style={{ width: `${t.skillLevel}%` }} />
                      </div>
                      <span className="text-xs font-medium text-green-600">{t.skillLevel}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {analytics?.weakTopics?.length > 0 && (
            <div>
              <p className="text-xs font-medium text-red-600 uppercase tracking-wide mb-2 flex items-center gap-1">
                <TrendingDown className="w-3 h-3" /> Needs Improvement
              </p>
              <div className="space-y-2">
                {analytics.weakTopics.slice(0, 3).map((t, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">{t.topic}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-24 h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-red-500 rounded-full" style={{ width: `${t.skillLevel}%` }} />
                      </div>
                      <span className="text-xs font-medium text-red-600">{t.skillLevel}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {(!analytics?.strongTopics?.length && !analytics?.weakTopics?.length) && (
            <p className="text-sm text-gray-500 py-4 text-center">Complete quizzes to see your topic performance</p>
          )}
        </div>

        {/* Recommendations */}
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Star className="w-5 h-5 text-yellow-500" /> Recommended For You
          </h3>
          <div className="space-y-3">
            {analytics?.recommendations?.slice(0, 4).map((rec, i) => (
              <div key={i} className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
                <div className="w-6 h-6 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs font-bold text-primary-600">{i + 1}</span>
                </div>
                <p className="text-sm text-gray-700">{rec}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Daily Challenges */}
      {analytics?.dailyChallenges && (
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-yellow-500" /> Daily Challenges
          </h3>
          <div className="grid sm:grid-cols-3 gap-4">
            {analytics.dailyChallenges.map((challenge, i) => (
              <div key={i} className={`p-4 rounded-xl border ${challenge.current >= challenge.target ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'}`}>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-medium text-gray-900">{challenge.title}</p>
                  <span className="text-xs text-primary-600 font-medium">+{challenge.xpReward} XP</span>
                </div>
                <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full transition-all ${challenge.current >= challenge.target ? 'bg-green-500' : 'bg-primary-500'}`}
                    style={{ width: `${Math.min(100, (challenge.current / challenge.target) * 100)}%` }} />
                </div>
                <p className="text-xs text-gray-500 mt-1">{challenge.current}/{challenge.target} completed</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
