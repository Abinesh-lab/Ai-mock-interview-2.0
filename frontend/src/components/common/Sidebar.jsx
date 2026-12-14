import React from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { useAuth } from '../../context/AuthContext';
import ThemeToggle from './ThemeToggle';
import {
  Sparkles,
  LayoutDashboard,
  Users,
  BookOpen,
  HelpCircle,
  FileText,
  MessageSquare,
  Briefcase,
  Layers,
  Award,
  Video,
  BarChart2,
  Calendar,
  History,
  User,
  LogOut,
} from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getNavLinks = () => {
    if (user?.role === 'admin') {
      return [
        { label: 'Overview', path: '/admin', icon: LayoutDashboard, exact: true },
        { label: 'Users & Approvals', path: '/admin/users', icon: Users },
        { label: 'Course Catalog', path: '/admin/courses', icon: BookOpen },
        { label: 'Question Bank', path: '/admin/questions', icon: HelpCircle },
        { label: 'All Sessions', path: '/admin/sessions', icon: FileText },
        { label: 'Inquiries', path: '/admin/messages', icon: MessageSquare },
      ];
    }

    if (user?.role === 'company') {
      return [
        { label: 'Dashboard', path: '/company', icon: LayoutDashboard, exact: true },
        { label: 'Templates', path: '/company/templates', icon: Layers },
        { label: 'Candidate Results', path: '/company/results', icon: Award },
        { label: 'Company Profile', path: '/company/profile', icon: Briefcase },
      ];
    }

    return [
      { label: 'Dashboard', path: '/student', icon: LayoutDashboard, exact: true },
      { label: 'Browse Interviews', path: '/student/browse', icon: Briefcase },
      { label: 'AI Video Interview', path: '/student/video-setup', icon: Video },
      { label: 'Weak Areas & Skills', path: '/student/weak-areas', icon: BarChart2 },
      { label: '7-Day Study Plan', path: '/student/study-plan', icon: Calendar },
      { label: 'Session History', path: '/student/history', icon: History },
      { label: 'My Resume & Profile', path: '/student/profile', icon: User },
    ];
  };

  const navLinks = getNavLinks();

  return (
    <aside className="w-[220px] shrink-0 sticky top-0 h-screen bg-cardSurface border-r border-cardBorder flex flex-col justify-between select-none relative z-20 overflow-hidden">
      <div className="flex flex-col flex-1 min-h-0">
        {/* Logo header + Theme Toggle */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-cardBorder bg-sectionBg">
          <NavLink to="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg bg-charcoal dark:bg-brand flex items-center justify-center text-brand dark:text-charcoal shadow-xs">
              <Sparkles className="w-4 h-4" />
            </div>
            <span className="font-bold text-sm tracking-tight text-textMain">
              MockPrep <span className="text-lavender-deep font-extrabold">AI</span>
            </span>
          </NavLink>
          <ThemeToggle className="p-1.5" />
        </div>

        {/* User Role Tag */}
        <div className="px-5 py-3 bg-sectionBg/70 border-b border-cardBorder">
          <p className="text-[10px] uppercase tracking-wider text-textMuted font-bold">Portal Mode</p>
          <p className="text-xs font-bold text-lavender-deep capitalize flex items-center justify-between mt-0.5">
            {user?.role} Console
            <span className="w-2.5 h-2.5 rounded-full bg-brand border border-charcoal/25" title="Online" />
          </p>
        </div>

        {/* Navigation list with Motion layoutId */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {navLinks.map((item) => {
            const Icon = item.icon;
            const isActive = item.exact
              ? location.pathname === item.path
              : location.pathname.startsWith(item.path);

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={`relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors ${
                  isActive
                    ? 'text-charcoal font-bold'
                    : 'text-textMuted hover:text-textMain hover:bg-sectionBg'
                }`}
              >
                {/* Motion layoutId animated indicator sliding between items */}
                {isActive && (
                  <motion.div
                    layoutId="sidebarActiveIndicator"
                    className="absolute inset-0 bg-brand border-l-4 border-charcoal dark:border-lavender rounded-lg shadow-xs pointer-events-none"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                <Icon className={`w-4 h-4 shrink-0 relative z-10 ${isActive ? 'text-charcoal' : 'text-textMuted'}`} />
                <span className="truncate relative z-10">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* User footer & Logout */}
      <div className="p-3 border-t border-cardBorder bg-sectionBg/60">
        <div className="px-3 py-2 mb-2 bg-cardSurface rounded-lg border border-cardBorder">
          <p className="text-xs font-semibold text-textMain truncate">{user?.name}</p>
          <p className="text-[10px] text-textMuted truncate">{user?.email}</p>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-textMuted hover:text-status-danger hover:bg-red-50 dark:hover:bg-red-950/30 border border-transparent hover:border-red-200 dark:hover:border-red-900/40 transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
