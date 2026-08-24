import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import LandingPage from './pages/LandingPage.jsx';
import LoginPage from './pages/auth/LoginPage.jsx';
import RegisterPage from './pages/auth/RegisterPage.jsx';
import StudentLayout from './components/layout/StudentLayout.jsx';
import StudentDashboard from './pages/dashboard/StudentDashboard.jsx';
import AITutorPage from './pages/tutor/AITutorPage.jsx';
import QuizPracticePage from './pages/quiz/QuizPracticePage.jsx';
import DocumentLearningPage from './pages/documents/DocumentLearningPage.jsx';
import FlashcardsPage from './pages/flashcards/FlashcardsPage.jsx';
import CodingLabPage from './pages/coding/CodingLabPage.jsx';
import MockTestPage from './pages/mocktests/MockTestPage.jsx';
import MyProgressPage from './pages/progress/MyProgressPage.jsx';
import ProfilePage from './pages/profile/ProfilePage.jsx';
import SettingsPage from './pages/settings/SettingsPage.jsx';
import TeacherDashboard from './pages/dashboard/TeacherDashboard.jsx';
import AdminDashboard from './pages/dashboard/AdminDashboard.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" />;
  return children;
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to={user.role === 'admin' ? '/admin' : user.role === 'teacher' ? '/teacher' : '/dashboard'} />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<PublicRoute><LandingPage /></PublicRoute>} />
      <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />

      {/* Student Routes */}
      <Route path="/dashboard" element={<ProtectedRoute roles={['student']}><StudentLayout><StudentDashboard /></StudentLayout></ProtectedRoute>} />
      <Route path="/tutor" element={<ProtectedRoute roles={['student']}><StudentLayout><AITutorPage /></StudentLayout></ProtectedRoute>} />
      <Route path="/quiz" element={<ProtectedRoute roles={['student']}><StudentLayout><QuizPracticePage /></StudentLayout></ProtectedRoute>} />
      <Route path="/documents" element={<ProtectedRoute roles={['student']}><StudentLayout><DocumentLearningPage /></StudentLayout></ProtectedRoute>} />
      <Route path="/flashcards" element={<ProtectedRoute roles={['student']}><StudentLayout><FlashcardsPage /></StudentLayout></ProtectedRoute>} />
      <Route path="/coding" element={<ProtectedRoute roles={['student']}><StudentLayout><CodingLabPage /></StudentLayout></ProtectedRoute>} />
      <Route path="/mock-tests" element={<ProtectedRoute roles={['student']}><StudentLayout><MockTestPage /></StudentLayout></ProtectedRoute>} />
      <Route path="/progress" element={<ProtectedRoute roles={['student']}><StudentLayout><MyProgressPage /></StudentLayout></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute roles={['student', 'teacher']}><StudentLayout><ProfilePage /></StudentLayout></ProtectedRoute>} />
      <Route path="/settings" element={<ProtectedRoute roles={['student']}><StudentLayout><SettingsPage /></StudentLayout></ProtectedRoute>} />

      {/* Teacher Routes */}
      <Route path="/teacher" element={<ProtectedRoute roles={['teacher']}><StudentLayout><TeacherDashboard /></StudentLayout></ProtectedRoute>} />

      {/* Admin Routes */}
      <Route path="/admin" element={<ProtectedRoute roles={['admin']}><StudentLayout><AdminDashboard /></StudentLayout></ProtectedRoute>} />

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
