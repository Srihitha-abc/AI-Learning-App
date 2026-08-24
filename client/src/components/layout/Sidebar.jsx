import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import {
  LayoutDashboard, MessageSquare, Brain, FileText, Layers,
  Code2, ClipboardCheck, BarChart3, Trophy, User, Settings, LogOut,
  BookOpen, X, Menu, ChevronLeft
} from 'lucide-react';
import { useState } from 'react';

const studentLinks = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/tutor', icon: MessageSquare, label: 'AI Tutor' },
  { to: '/quiz', icon: Brain, label: 'Quiz & Practice' },
  { to: '/documents', icon: FileText, label: 'Document Learning' },
  { to: '/flashcards', icon: Layers, label: 'Flashcards' },
  { to: '/coding', icon: Code2, label: 'Coding Lab' },
  { to: '/mock-tests', icon: ClipboardCheck, label: 'Mock Tests' },
  { to: '/progress', icon: BarChart3, label: 'My Progress' },
];

const teacherLinks = [
  { to: '/teacher', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/dashboard', icon: BarChart3, label: 'View Analytics' },
];

const adminLinks = [
  { to: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const links = user?.role === 'admin' ? adminLinks : user?.role === 'teacher' ? teacherLinks : studentLinks;

  const bottomLinks = [
    { to: '/profile', icon: User, label: 'Profile' },
    ...(user?.role === 'student' ? [{ to: '/settings', icon: Settings, label: 'Settings' }] : []),
  ];

  const SidebarContent = ({ isMobile = false }) => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className={`flex items-center ${collapsed && !isMobile ? 'justify-center' : 'justify-between'} px-4 py-5 border-b border-gray-100`}>
        {(!collapsed || isMobile) && (
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900 leading-tight">LearnAI</h1>
              <p className="text-[10px] text-gray-400 font-medium tracking-wide uppercase">AI Learning Platform</p>
            </div>
          </div>
        )}
        {collapsed && !isMobile && (
          <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
        )}
        {isMobile && (
          <button onClick={() => setMobileOpen(false)} className="p-2 hover:bg-gray-100 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        )}
        {!isMobile && (
          <button onClick={() => setCollapsed(!collapsed)} className="p-1.5 hover:bg-gray-100 rounded-lg hidden lg:block">
            <ChevronLeft className={`w-4 h-4 transition-transform ${collapsed ? 'rotate-180' : ''}`} />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {links.map(link => (
          <NavLink
            key={link.to}
            to={link.to}
            onClick={() => isMobile && setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-primary-50 text-primary-700'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              } ${collapsed && !isMobile ? 'justify-center' : ''}`
            }
          >
            <link.icon className="w-5 h-5 flex-shrink-0" />
            {(!collapsed || isMobile) && <span>{link.label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Bottom section */}
      <div className="border-t border-gray-100 px-3 py-3 space-y-1">
        {bottomLinks.map(link => (
          <NavLink
            key={link.to}
            to={link.to}
            onClick={() => isMobile && setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-50'
              } ${collapsed && !isMobile ? 'justify-center' : ''}`
            }
          >
            <link.icon className="w-5 h-5" />
            {(!collapsed || isMobile) && <span>{link.label}</span>}
          </NavLink>
        ))}

        <button
          onClick={() => { logout(); navigate('/login'); }}
          className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-all ${collapsed && !isMobile ? 'justify-center' : ''}`}
        >
          <LogOut className="w-5 h-5" />
          {(!collapsed || isMobile) && <span>Logout</span>}
        </button>
      </div>

      {/* User card */}
      {(!collapsed || isMobile) && (
        <div className="px-3 py-3 border-t border-gray-100">
          <div className="flex items-center gap-3 px-3 py-2 bg-gray-50 rounded-xl">
            <div className="w-9 h-9 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 font-semibold text-sm">
              {user?.name?.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{user?.name}</p>
              <p className="text-xs text-gray-400 capitalize">{user?.role}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Mobile header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-40 bg-white border-b border-gray-100 px-4 py-3 flex items-center gap-3">
        <button onClick={() => setMobileOpen(true)} className="p-2 hover:bg-gray-100 rounded-lg">
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg flex items-center justify-center">
            <BookOpen className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-gray-900">LearnAI</span>
        </div>
      </div>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/50" onClick={() => setMobileOpen(false)}>
          <div className="w-72 h-full bg-white shadow-xl" onClick={e => e.stopPropagation()}>
            <SidebarContent isMobile />
          </div>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className={`hidden lg:block fixed left-0 top-0 bottom-0 bg-white border-r border-gray-100 z-30 transition-all duration-300 ${collapsed ? 'w-[72px]' : 'w-64'}`}>
        <SidebarContent />
      </aside>
    </>
  );
}
