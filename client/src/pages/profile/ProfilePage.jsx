import { useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import api from '../../services/api.js';
import { User, Mail, Shield, Flame, Zap, Trophy, Edit2, Save, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [loading, setLoading] = useState(false);

  const saveProfile = async () => {
    if (!name.trim()) return toast.error('Name is required');
    setLoading(true);
    try {
      const data = await api.updateProfile({ name });
      updateUser(data);
      setEditing(false);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Profile</h1>

      <div className="card p-6 mb-6">
        <div className="flex items-start gap-6">
          <div className="w-20 h-20 bg-primary-100 rounded-2xl flex items-center justify-center text-primary-700 text-3xl font-bold flex-shrink-0">
            {user?.name?.charAt(0)}
          </div>
          <div className="flex-1">
            {editing ? (
              <div className="flex items-center gap-3">
                <input value={name} onChange={e => setName(e.target.value)} className="input-field flex-1" />
                <button onClick={saveProfile} disabled={loading} className="btn-primary flex items-center gap-1 text-sm">
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Save className="w-4 h-4" /> Save</>}
                </button>
                <button onClick={() => { setEditing(false); setName(user?.name || ''); }} className="btn-secondary text-sm">Cancel</button>
              </div>
            ) : (
              <div className="flex items-center gap-3 mb-2">
                <h2 className="text-xl font-bold text-gray-900">{user?.name}</h2>
                <button onClick={() => setEditing(true)} className="p-1.5 hover:bg-gray-100 rounded-lg">
                  <Edit2 className="w-4 h-4 text-gray-500" />
                </button>
              </div>
            )}
            <div className="flex items-center gap-4 text-sm text-gray-500 mt-2">
              <span className="flex items-center gap-1"><Mail className="w-4 h-4" /> {user?.email}</span>
              <span className="flex items-center gap-1"><Shield className="w-4 h-4" /> {user?.role}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="card p-5 text-center">
          <Flame className="w-8 h-8 text-orange-500 mx-auto mb-2" />
          <p className="text-2xl font-bold text-gray-900">{user?.streak || 0}</p>
          <p className="text-sm text-gray-500">Day Streak</p>
        </div>
        <div className="card p-5 text-center">
          <Zap className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
          <p className="text-2xl font-bold text-gray-900">{user?.xp || 0}</p>
          <p className="text-sm text-gray-500">Total XP</p>
        </div>
        <div className="card p-5 text-center">
          <Trophy className="w-8 h-8 text-purple-500 mx-auto mb-2" />
          <p className="text-2xl font-bold text-gray-900">Level {user?.level || 1}</p>
          <p className="text-sm text-gray-500">Current Level</p>
        </div>
      </div>

      <div className="card p-6">
        <h3 className="font-semibold text-gray-900 mb-4">XP Progress</h3>
        <div className="w-full h-4 bg-gray-100 rounded-full overflow-hidden mb-2">
          <div className="h-full bg-gradient-to-r from-primary-500 to-accent-500 rounded-full transition-all"
            style={{ width: `${((user?.xp || 0) % 500) / 5}%` }} />
        </div>
        <p className="text-sm text-gray-500">{(user?.xp || 0) % 500}/500 XP to next level</p>
      </div>
    </div>
  );
}
