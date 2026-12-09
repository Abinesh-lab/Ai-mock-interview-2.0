import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, useScroll, AnimatePresence } from 'motion/react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { Sparkles, Menu, X, LogOut, LayoutDashboard } from 'lucide-react';
import Button from './Button';
import ThemeToggle from './ThemeToggle';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const { scrollY } = useScroll();

  useEffect(() => {
    return scrollY.on('change', (latest) => {
      setIsScrolled(latest > 36);
    });
  }, [scrollY]);

  const getDashboardPath = () => {
    if (user?.role === 'admin') return '/admin';
    if (user?.role === 'company') return '/company';
    return '/student';
  };

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'Courses', path: '/courses' },
    { label: 'About us', path: '/about' },
    { label: 'Contact', path: '/contact' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const scrolledBg = isDark ? 'rgba(14, 15, 18, 0.88)' : 'rgba(255, 255, 255, 0.90)';
  const transparentBg = isDark ? 'rgba(14, 15, 18, 0)' : 'rgba(255, 255, 255, 0)';
  const scrolledBorder = isDark ? 'rgba(42, 46, 57, 0.95)' : 'rgba(229, 227, 238, 0.95)';
  const transparentBorder = isDark ? 'rgba(42, 46, 57, 0)' : 'rgba(229, 227, 238, 0)';

  return (
    <motion.header
      animate={{
        backgroundColor: isScrolled ? scrolledBg : transparentBg,
        backdropFilter: isScrolled ? 'blur(16px)' : 'blur(0px)',
        borderBottomColor: isScrolled ? scrolledBorder : transparentBorder,
        height: isScrolled ? '64px' : '74px',
      }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="fixed top-0 inset-x-0 z-40 border-b flex items-center transition-shadow"
      style={{
        boxShadow: isScrolled
          ? isDark
            ? '0 10px 30px -10px rgba(0, 0, 0, 0.7)'
            : '0 8px 28px -10px rgba(17, 18, 21, 0.08)'
          : 'none',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-lg bg-charcoal dark:bg-brand flex items-center justify-center text-brand dark:text-charcoal shadow-sm group-hover:shadow-[0_0_16px_rgba(181,140,255,0.45)] transition-shadow">
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="font-bold text-xl tracking-tight text-textMain">
              MockPrep <span className="text-lavender-deep font-extrabold">AI</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`text-sm font-medium transition-colors relative py-1.5 ${
                    isActive ? 'text-textMain font-bold' : 'text-textMuted hover:text-textMain'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <motion.span
                      layoutId="navUnderline"
                      className="absolute bottom-0 left-0 right-0 h-[3px] rounded-full bg-brand shadow-[0_2px_8px_rgba(232,255,71,0.75)]"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden md:flex items-center gap-3">
            <ThemeToggle />

            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <Button
                  variant="secondary"
                  size="sm"
                  icon={LayoutDashboard}
                  onClick={() => navigate(getDashboardPath())}
                >
                  Dashboard
                </Button>
                <div className="flex items-center gap-2 pl-2 border-l border-cardBorder">
                  <span className="text-xs font-semibold text-lavender-deep bg-lavender-soft border border-lavender/45 py-1 px-2.5 rounded-full">
                    {user?.name?.split(' ')[0]} ({user?.role})
                  </span>
                  <button
                    onClick={handleLogout}
                    title="Sign out"
                    className="p-1.5 text-textMuted hover:text-status-danger hover:bg-red-50 dark:hover:bg-red-950/40 rounded-md transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <>
                <Button variant="ghost" size="sm" onClick={() => navigate('/login')}>
                  Log in
                </Button>
                <Button variant="dark" size="sm" onClick={() => navigate('/register')}>
                  Sign up free
                </Button>
              </>
            )}
          </div>

          {/* Mobile menu trigger */}
          <div className="flex md:hidden items-center gap-2">
            <ThemeToggle />
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-md text-textMuted hover:text-textMain hover:bg-sectionBg"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="md:hidden absolute top-full inset-x-0 border-b border-cardBorder bg-cardSurface/95 backdrop-blur-xl px-4 pt-3 pb-6 space-y-3 shadow-xl"
          >
            <div className="space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block px-3 py-2 rounded-md text-base font-medium ${
                    location.pathname === link.path
                      ? 'bg-brand text-charcoal font-bold'
                      : 'text-textMuted hover:bg-sectionBg hover:text-textMain'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>
            <div className="pt-4 border-t border-cardBorder flex flex-col gap-2">
              {isAuthenticated ? (
                <>
                  <Button
                    variant="primary"
                    className="w-full"
                    icon={LayoutDashboard}
                    onClick={() => {
                      setMobileMenuOpen(false);
                      navigate(getDashboardPath());
                    }}
                  >
                    Go to {user?.role} dashboard
                  </Button>
                  <Button
                    variant="secondary"
                    className="w-full text-status-danger"
                    icon={LogOut}
                    onClick={() => {
                      setMobileMenuOpen(false);
                      handleLogout();
                    }}
                  >
                    Log out
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    variant="secondary"
                    className="w-full"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      navigate('/login');
                    }}
                  >
                    Log in
                  </Button>
                  <Button
                    variant="dark"
                    className="w-full"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      navigate('/register');
                    }}
                  >
                    Sign up free
                  </Button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
};

export default Navbar;
