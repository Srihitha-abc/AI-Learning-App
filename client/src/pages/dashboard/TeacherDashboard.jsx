import { useState, useEffect } from 'react';
import api from '../../services/api.js';
import { BookOpen, Users, Brain, Plus, BarChart3, Loader2, Eye, TrendingUp, Target, X } from 'lucide-react';
import toast from 'react-hot-toast';

export default function TeacherDashboard() {
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showCreateCourse, setShowCreateCourse] = useState(false);
  const [courseForm, setCourseForm] = useState({ title: '', description: '', subject: '', difficulty: 'beginner' });
  const [creating, setCreating] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    Promise.all([
      api.getTeacherCourses().catch(() => []),
      api.getStudentPerformance().catch(() => []),
      api.getTeacherAnalytics().catch(() => null),
    ]).then(([c, s, a]) => {
      setCourses(c);
      setStudents(s);
      setAnalytics(a);
      setLoading(false);
    });
  }, []);

  const createCourse = async () => {
    if (!courseForm.title || !courseForm.subject) return toast.error('Title and subject required');
    setCreating(true);
    try {
      const course = await api.createTeacherCourse(courseForm);
      setCourses(prev => [course, ...prev]);
      setShowCreateCourse(false);
      setCourseForm({ title: '', description: '', subject: '', difficulty: 'beginner' });
      toast.success('Course created!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCreating(false);
    }
  };

  if (loading) return (
    <div className="space-y-6">
      {[...Array(3)].map((_, i) => <div key={i} className="h-40 bg-gray-200 rounded-2xl animate-pulse" />)}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Teacher Dashboard</h1>
          <p className="text-gray-600">Manage courses, quizzes, and monitor student progress</p>
        </div>
        <button onClick={() => setShowCreateCourse(true)} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Create Course
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Students', value: analytics?.totalStudents || 0, icon: Users, color: 'bg-blue-50 text-blue-600' },
          { label: 'Active This Week', value: analytics?.activeStudents || 0, icon: TrendingUp, color: 'bg-green-50 text-green-600' },
          { label: 'My Courses', value: courses.length, icon: BookOpen, color: 'bg-purple-50 text-purple-600' },
          { label: 'Average Score', value: `${analytics?.averageScore || 0}%`, icon: Target, color: 'bg-yellow-50 text-yellow-600' },
        ].map((s, i) => (
          <div key={i} className="card p-5">
            <div className={`w-10 h-10 ${s.color} rounded-xl flex items-center justify-center mb-3`}>
              <s.icon className="w-5 h-5" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{s.value}</p>
            <p className="text-sm text-gray-500">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        {['overview', 'students', 'courses'].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-all ${
              activeTab === tab ? 'border-primary-500 text-primary-700' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}>
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Overview */}
      {activeTab === 'overview' && (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="card p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Recent Activity</h3>
            {analytics?.recentAttempts?.length > 0 ? (
              <div className="space-y-3">
                {analytics.recentAttempts.slice(0, 5).map((a, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{a.user?.name || 'Student'}</p>
                      <p className="text-xs text-gray-500">{a.subject} • {a.topic || 'General'}</p>
                    </div>
                    <span className={`font-bold text-sm ${a.percentage >= 70 ? 'text-green-600' : a.percentage >= 50 ? 'text-yellow-600' : 'text-red-600'}`}>
                      {a.percentage}%
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500 text-center py-4">No recent activity</p>
            )}
          </div>
          <div className="card p-6">
            <h3 className="font-semibold text-gray-900 mb-4">My Courses</h3>
            {courses.length > 0 ? (
              <div className="space-y-3">
                {courses.slice(0, 5).map((c, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{c.title}</p>
                      <p className="text-xs text-gray-500">{c.subject} • {c.difficulty}</p>
                    </div>
                    <span className={`badge ${c.isPublished ? 'badge-green' : 'badge-yellow'}`}>
                      {c.isPublished ? 'Published' : 'Draft'}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500 text-center py-4">No courses yet. Create your first course!</p>
            )}
          </div>
        </div>
      )}

      {/* Students */}
      {activeTab === 'students' && (
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Student Performance</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b">
                  <th className="pb-3 font-medium">Student</th>
                  <th className="pb-3 font-medium">Email</th>
                  <th className="pb-3 font-medium">Quiz Attempts</th>
                  <th className="pb-3 font-medium">Avg Score</th>
                  <th className="pb-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s, i) => (
                  <tr key={i} className="border-b last:border-0">
                    <td className="py-3 flex items-center gap-3">
                      <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 text-xs font-bold">
                        {s.user?.name?.charAt(0) || '?'}
                      </div>
                      <span className="font-medium text-gray-900">{s.user?.name || 'Unknown'}</span>
                    </td>
                    <td className="py-3 text-gray-500">{s.user?.email}</td>
                    <td className="py-3">{s.quizAttempts}</td>
                    <td className="py-3">
                      <span className={`font-bold ${s.avgScore >= 70 ? 'text-green-600' : s.avgScore >= 50 ? 'text-yellow-600' : 'text-red-600'}`}>
                        {s.avgScore}%
                      </span>
                    </td>
                    <td className="py-3">
                      <span className={`badge ${s.quizAttempts > 0 ? 'badge-green' : 'badge-yellow'}`}>
                        {s.quizAttempts > 0 ? 'Active' : 'No Activity'}
                      </span>
                    </td>
                  </tr>
                ))}
                {students.length === 0 && (
                  <tr><td colSpan={5} className="py-8 text-center text-gray-500">No students yet</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Courses */}
      {activeTab === 'courses' && (
        <div className="space-y-4">
          {courses.map(c => (
            <div key={c._id} className="card p-5 flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-gray-900">{c.title}</h3>
                <p className="text-sm text-gray-500">{c.subject} • {c.difficulty} • {c.topics?.length || 0} topics</p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`badge ${c.isPublished ? 'badge-green' : 'badge-yellow'}`}>
                  {c.isPublished ? 'Published' : 'Draft'}
                </span>
              </div>
            </div>
          ))}
          {courses.length === 0 && (
            <div className="text-center py-12">
              <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No courses yet. Click "Create Course" to get started.</p>
            </div>
          )}
        </div>
      )}

      {/* Create Course Modal */}
      {showCreateCourse && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setShowCreateCourse(false)}>
          <div className="bg-white rounded-2xl w-full max-w-lg p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-gray-900">Create Course</h2>
              <button onClick={() => setShowCreateCourse(false)} className="p-2 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="label">Title</label>
                <input value={courseForm.title} onChange={e => setCourseForm(p => ({ ...p, title: e.target.value }))} className="input-field" placeholder="Course title" />
              </div>
              <div>
                <label className="label">Description</label>
                <textarea value={courseForm.description} onChange={e => setCourseForm(p => ({ ...p, description: e.target.value }))} className="input-field" rows={3} placeholder="Course description" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Subject</label>
                  <input value={courseForm.subject} onChange={e => setCourseForm(p => ({ ...p, subject: e.target.value }))} className="input-field" placeholder="e.g. Computer Science" />
                </div>
                <div>
                  <label className="label">Difficulty</label>
                  <select value={courseForm.difficulty} onChange={e => setCourseForm(p => ({ ...p, difficulty: e.target.value }))} className="input-field">
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>
              </div>
              <button onClick={createCourse} disabled={creating} className="btn-primary w-full">
                {creating ? <Loader2 className="w-4 h-4 animate-spin inline mr-2" /> : null}
                Create Course
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
