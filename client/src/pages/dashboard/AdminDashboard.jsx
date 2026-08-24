import { useState, useEffect } from 'react';
import api from '../../services/api.js';
import { Users, BookOpen, Brain, BarChart3, Shield, Search, Edit2, Trash2, Loader2, X, ChevronLeft, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    api.getPlatformAnalytics().then(data => { setAnalytics(data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    api.getUsers({ page, search, role: roleFilter }).then(data => {
      setUsers(data.users);
      setTotalUsers(data.total);
    }).catch(() => {});
  }, [page, search, roleFilter]);

  const toggleUserStatus = async (userId, isActive) => {
    try {
      await api.updateUser(userId, { isActive: !isActive });
      setUsers(prev => prev.map(u => u._id === userId ? { ...u, isActive: !isActive } : u));
      toast.success('User updated');
    } catch {
      toast.error('Failed to update');
    }
  };

  const changeRole = async (userId, role) => {
    try {
      await api.updateUser(userId, { role });
      setUsers(prev => prev.map(u => u._id === userId ? { ...u, role } : u));
      toast.success('Role updated');
    } catch {
      toast.error('Failed to update');
    }
  };

  const deleteUser = async (userId) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    try {
      await api.deleteUser(userId);
      setUsers(prev => prev.filter(u => u._id !== userId));
      toast.success('User deleted');
    } catch {
      toast.error('Failed to delete');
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
          <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600">Manage users, courses, and platform settings</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-red-50 rounded-xl">
          <Shield className="w-5 h-5 text-red-600" />
          <span className="text-sm font-medium text-red-700">Admin Access</span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Students', value: analytics?.totalStudents || 0, icon: Users, color: 'bg-blue-50 text-blue-600' },
          { label: 'Total Teachers', value: analytics?.totalTeachers || 0, icon: BookOpen, color: 'bg-green-50 text-green-600' },
          { label: 'Active Users (7d)', value: analytics?.activeUsers || 0, icon: BarChart3, color: 'bg-purple-50 text-purple-600' },
          { label: 'Total Quizzes', value: analytics?.totalQuizzes || 0, icon: Brain, color: 'bg-yellow-50 text-yellow-600' },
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

      {/* More Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Mock Tests', value: analytics?.totalMockTests || 0 },
          { label: 'Quiz Attempts', value: analytics?.totalQuizAttempts || 0 },
          { label: 'Code Submissions', value: analytics?.totalCodingSubmissions || 0 },
        ].map((s, i) => (
          <div key={i} className="card p-4 text-center">
            <p className="text-xl font-bold text-gray-900">{s.value}</p>
            <p className="text-sm text-gray-500">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        {['users', 'overview'].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-all ${
              activeTab === tab ? 'border-primary-500 text-primary-700' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}>
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div className="card">
          <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
                className="input-field pl-10 text-sm" placeholder="Search users..." />
            </div>
            <select value={roleFilter} onChange={e => { setRoleFilter(e.target.value); setPage(1); }}
              className="input-field w-auto text-sm">
              <option value="">All Roles</option>
              <option value="student">Students</option>
              <option value="teacher">Teachers</option>
              <option value="admin">Admins</option>
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b">
                  <th className="px-4 py-3 font-medium">User</th>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">XP</th>
                  <th className="px-4 py-3 font-medium">Level</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u._id} className="border-b last:border-0 hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 text-xs font-bold">
                          {u.name?.charAt(0)}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{u.name}</p>
                          <p className="text-xs text-gray-500">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <select value={u.role} onChange={e => changeRole(u._id, e.target.value)}
                        className="text-xs bg-gray-100 rounded-lg px-2 py-1 border-0">
                        <option value="student">Student</option>
                        <option value="teacher">Teacher</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 font-medium">{u.xp}</td>
                    <td className="px-4 py-3">{u.level}</td>
                    <td className="px-4 py-3">
                      <button onClick={() => toggleUserStatus(u._id, u.isActive)}
                        className={`badge ${u.isActive ? 'badge-green' : 'badge-red'}`}>
                        {u.isActive ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => deleteUser(u._id)} className="p-1.5 hover:bg-red-50 rounded-lg">
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {totalUsers > 10 && (
            <div className="p-4 border-t border-gray-100 flex items-center justify-between">
              <span className="text-sm text-gray-500">Page {page} of {Math.ceil(totalUsers / 10)}</span>
              <div className="flex gap-2">
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary text-sm py-1.5"><ChevronLeft className="w-4 h-4" /></button>
                <button onClick={() => setPage(p => p + 1)} disabled={page >= Math.ceil(totalUsers / 10)} className="btn-secondary text-sm py-1.5"><ChevronRight className="w-4 h-4" /></button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Overview Tab */}
      {activeTab === 'overview' && analytics?.dailyActive && (
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Daily Active Users (Last 7 Days)</h3>
          <div className="grid grid-cols-7 gap-2">
            {analytics.dailyActive.map((d, i) => {
              const maxUsers = Math.max(...analytics.dailyActive.map(x => x.users), 1);
              const height = Math.max(20, (d.users / maxUsers) * 150);
              return (
                <div key={i} className="flex flex-col items-center gap-2">
                  <span className="text-xs font-medium text-gray-600">{d.users}</span>
                  <div className="w-full bg-primary-100 rounded-t-lg" style={{ height: `${height}px` }}>
                    <div className="w-full bg-primary-500 rounded-t-lg" style={{ height: `${(d.users / maxUsers) * 100}%`, minHeight: d.users > 0 ? '8px' : '0' }} />
                  </div>
                  <span className="text-xs text-gray-500">{d.day}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
