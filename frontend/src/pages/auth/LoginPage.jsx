import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  User,
  ArrowRight,
  GraduationCap,
  BookOpen,
  ShieldAlert,
  X,
  AlertCircle,
  Lock,
  Mail,
  KeyRound,
  CheckCircle2,
  Eye,
  EyeOff,
} from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import ThemeToggle from '../../components/common/ThemeToggle';

const ROLE_TABS = [
  { id: 'student', label: 'Student', icon: GraduationCap },
  { id: 'teacher', label: 'Teacher', icon: BookOpen },
];

const LoginPage = ({ initialSuperadmin = false }) => {
  const { login, superadminLogin } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState('student');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showFpPassword, setShowFpPassword] = useState(false);
  const [showSaPassword, setShowSaPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Secret Superadmin Portal state
  const [logoClicks, setLogoClicks] = useState(0);
  const [showSuperadmin, setShowSuperadmin] = useState(initialSuperadmin);
  const [saUsername, setSaUsername] = useState('');
  const [saPassword, setSaPassword] = useState('');
  const [saLoading, setSaLoading] = useState(false);
  const [saError, setSaError] = useState('');

  // Forgot Password Modal state
  const [showForgot, setShowForgot] = useState(false);
  const [fpStep, setFpStep] = useState('email'); // 'email' | 'reset' | 'done'
  const [fpEmail, setFpEmail] = useState('');
  const [fpOtp, setFpOtp] = useState('');
  const [fpNewPassword, setFpNewPassword] = useState('');
  const [fpLoading, setFpLoading] = useState(false);
  const [fpError, setFpError] = useState('');
  const [fpInfo, setFpInfo] = useState('');

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        setShowSuperadmin(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleLogoClick = (e) => {
    e.preventDefault();
    const next = logoClicks + 1;
    if (next >= 5) {
      setLogoClicks(0);
      setShowSuperadmin(true);
    } else {
      setLogoClicks(next);
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!identifier.trim() || !password) {
      setError('Please enter your username or email and password.');
      return;
    }
    setLoading(true);
    try {
      const user = await login(identifier.trim(), password, role);
      if (user.role === 'superadmin') {
        navigate('/superadmin');
      } else if (user.role === 'admin') {
        navigate('/admin/dashboard');
      } else if (user.role === 'company') {
        navigate('/company/dashboard');
      } else {
        navigate('/student/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Sign in failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleSuperadminSubmit = async (e) => {
    e.preventDefault();
    setSaError('');
    if (!saUsername.trim() || !saPassword.trim()) {
      setSaError('Superadmin username and password are required.');
      return;
    }
    setSaLoading(true);
    try {
      await superadminLogin(saUsername.trim(), saPassword.trim());
      setShowSuperadmin(false);
      navigate('/superadmin');
    } catch (err) {
      setSaError(err.response?.data?.message || err.message || 'Invalid Superadmin credentials.');
    } finally {
      setSaLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full grid lg:grid-cols-12 bg-pageBg text-textMain">
      {/* Left Brand Panel */}
      <div className="lg:col-span-6 relative flex flex-col justify-between p-6 sm:p-10 lg:p-14 xl:p-16 bg-[#111215] text-[#FFFFFF] border-b lg:border-b-0 lg:border-r border-[#272A30] overflow-hidden">
        <div
          className="pointer-events-none absolute -top-28 -left-28 w-96 h-96 rounded-full opacity-20 blur-3xl"
          style={{ background: 'radial-gradient(circle, #B58CFF 0%, transparent 70%)' }}
        />
        <div
          className="pointer-events-none absolute -bottom-28 -right-20 w-96 h-96 rounded-full opacity-15 blur-3xl"
          style={{ background: 'radial-gradient(circle, #E8FF47 0%, transparent 70%)' }}
        />

        <div className="relative z-10 flex items-center justify-between">
          <button
            type="button"
            onClick={handleLogoClick}
            className="flex items-center gap-2.5 text-left group focus:outline-none"
            title="MockPrep AI"
          >
            <div className="w-10 h-10 rounded-xl bg-[#E8FF47] text-[#111215] flex items-center justify-center shadow-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="text-xl font-bold tracking-tight text-white">
              MockPrep <span className="text-[#B58CFF]">AI</span>
            </span>
          </button>

          <Link
            to="/"
            className="text-xs font-semibold px-3.5 py-2 rounded-lg border border-[#272A30] text-[#D4D6DC] hover:text-white hover:border-[#B58CFF] transition-colors"
          >
            Back to Home
          </Link>
        </div>

        <div className="relative z-10 my-12 lg:my-0">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-[#B58CFF]/15 text-[#B58CFF] border border-[#B58CFF]/30 mb-6">
            Student &amp; Teacher Portal
          </span>
          <h1 className="text-3xl sm:text-4xl xl:text-5xl font-extrabold tracking-tight leading-tight text-white">
            Practice smarter.
            <br />
            <span className="text-[#E8FF47]">Walk in ready.</span>
          </h1>
          <p className="mt-4 text-sm sm:text-base text-[#A1A5B0] max-w-lg leading-relaxed">
            Sign in with your username or email and password. New accounts are verified with a
            real 6-digit Email OTP.
          </p>

          <div className="mt-8 grid sm:grid-cols-2 gap-4 max-w-xl">
            <div className="p-4 rounded-xl bg-[#1A1C20] border border-[#272A30]">
              <p className="text-xs font-semibold text-[#E8FF47] uppercase tracking-wider">
                For Students
              </p>
              <p className="mt-1 text-sm text-[#D4D6DC]">
                AI text &amp; video mock interviews, resume deep-dives, and 7-day study plans.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#1A1C20] border border-[#272A30]">
              <p className="text-xs font-semibold text-[#B58CFF] uppercase tracking-wider">
                For Teachers
              </p>
              <p className="mt-1 text-sm text-[#D4D6DC]">
                Guide cohorts, review interview readiness, and track skill progression.
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs text-[#7B808C]">
          <span>© {new Date().getFullYear()} MockPrep AI</span>
          <span>Charcoal • Lemon • Electric Lavender</span>
        </div>
      </div>

      {/* Right Auth Form Panel */}
      <div className="lg:col-span-6 flex flex-col justify-between p-6 sm:p-10 lg:p-14 xl:p-16 bg-pageBg">
        <div className="flex items-center justify-end">
          <ThemeToggle />
        </div>

        <div className="w-full max-w-md mx-auto my-auto py-8">
          <div className="mb-7">
            <h2 className="text-2xl sm:text-3xl font-bold text-textMain tracking-tight">
              Welcome back
            </h2>
            <p className="mt-1.5 text-sm text-textMuted">
              Sign in with your username or email and password.
            </p>
          </div>

          {/* Student & Teacher Tabs Only */}
          <div className="grid grid-cols-2 gap-2 p-1.5 rounded-xl bg-sectionBg border border-borderCol mb-6">
            {ROLE_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = role === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setRole(tab.id);
                    setError('');
                  }}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-sm font-semibold transition-all ${
                    active
                      ? 'bg-[#111215] text-[#E8FF47] dark:bg-[#E8FF47] dark:text-[#111215] shadow-sm'
                      : 'text-textMuted hover:text-textMain'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {error && (
            <div className="mb-4 p-3.5 rounded-xl bg-[#EF4444]/10 border border-[#EF4444]/30 text-[#EF4444] text-sm flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-textMain mb-1.5">
                Username or Email
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-textMuted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="username or email@example.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-borderCol focus:outline-none focus:border-[#B58CFF]"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-medium text-textMain">Password</label>
                <button
                  type="button"
                  onClick={() => {
                    setShowForgot(true);
                    setFpStep('email');
                    setFpError('');
                    setFpInfo('');
                  }}
                  className="text-xs font-semibold text-[#9E72FF] hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-textMuted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-10 py-3 rounded-xl border border-borderCol focus:outline-none focus:border-[#B58CFF]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-textMuted hover:text-textMain p-1"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl font-bold text-sm bg-[#E8FF47] text-[#111215] hover:bg-[#D9F938] transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {loading ? 'Signing in...' : 'Sign In'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-textMuted">
            Don&apos;t have an account?{' '}
            <Link
              to="/register"
              className="font-semibold text-[#9E72FF] hover:underline"
            >
              Sign up with Email OTP
            </Link>
          </p>
        </div>

        <div className="text-center text-xs text-textMuted">
          Protected by bcrypt password hashing &amp; JWT sessions
        </div>
      </div>

      {/* Forgot Password Modal */}
      <AnimatePresence>
        {showForgot && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              className="w-full max-w-md rounded-2xl bg-cardBg text-textMain border border-borderCol p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-bold">Reset Password</h3>
                  <p className="text-xs text-textMuted">
                    Verify with a 6-digit OTP sent to your email
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowForgot(false)}
                  className="p-1.5 rounded-lg text-textMuted hover:text-textMain"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {fpError && (
                <div className="mb-4 p-3 rounded-xl bg-[#EF4444]/10 border border-[#EF4444]/30 text-[#EF4444] text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{fpError}</span>
                </div>
              )}

              {fpInfo && (
                <div className="mb-4 p-3 rounded-xl bg-[#B58CFF]/15 border border-[#B58CFF]/40 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-[#9E72FF]" />
                  <span>{fpInfo}</span>
                </div>
              )}

              {fpStep === 'email' && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setFpError('');
                    setFpInfo('');
                    setFpLoading(true);
                    try {
                      const res = await api.post('/auth/forgot-password/send-otp', {
                        email: fpEmail.trim(),
                      });
                      setFpInfo(res.data?.message || 'Reset OTP sent.');
                      setFpStep('reset');
                    } catch (err) {
                      setFpError(
                        err.response?.data?.message || err.message || 'Failed to send reset OTP.'
                      );
                    } finally {
                      setFpLoading(false);
                    }
                  }}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-xs font-semibold text-textMuted mb-1.5">
                      Registered Email
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-textMuted absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        required
                        value={fpEmail}
                        onChange={(e) => setFpEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-borderCol text-sm focus:outline-none focus:border-[#B58CFF]"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={fpLoading}
                    className="w-full py-2.5 px-4 rounded-xl font-bold text-sm bg-[#E8FF47] text-[#111215] hover:bg-[#D9F938] transition-colors disabled:opacity-60"
                  >
                    {fpLoading ? 'Sending OTP...' : 'Send Reset OTP'}
                  </button>
                </form>
              )}

              {fpStep === 'reset' && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setFpError('');
                    setFpLoading(true);
                    try {
                      const res = await api.post('/auth/forgot-password/reset', {
                        email: fpEmail.trim(),
                        otp: fpOtp.trim(),
                        newPassword: fpNewPassword,
                      });
                      setFpInfo(res.data?.message || 'Password reset successfully.');
                      setFpStep('done');
                    } catch (err) {
                      setFpError(
                        err.response?.data?.message || err.message || 'Failed to reset password.'
                      );
                    } finally {
                      setFpLoading(false);
                    }
                  }}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-xs font-semibold text-textMuted mb-1.5">
                      6-Digit OTP
                    </label>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-textMuted absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        required
                        value={fpOtp}
                        onChange={(e) => setFpOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        placeholder="Enter 6-digit OTP"
                        className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-borderCol text-sm font-mono tracking-widest focus:outline-none focus:border-[#B58CFF]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-textMuted mb-1.5">
                      New Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-textMuted absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type={showFpPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={fpNewPassword}
                        onChange={(e) => setFpNewPassword(e.target.value)}
                        placeholder="At least 6 characters"
                        className="w-full pl-9 pr-10 py-2.5 rounded-xl border border-borderCol text-sm focus:outline-none focus:border-[#B58CFF]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowFpPassword((v) => !v)}
                        aria-label={showFpPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-textMuted hover:text-textMain p-1"
                      >
                        {showFpPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={fpLoading}
                    className="w-full py-2.5 px-4 rounded-xl font-bold text-sm bg-[#E8FF47] text-[#111215] hover:bg-[#D9F938] transition-colors disabled:opacity-60"
                  >
                    {fpLoading ? 'Resetting...' : 'Verify OTP & Reset Password'}
                  </button>
                </form>
              )}

              {fpStep === 'done' && (
                <button
                  type="button"
                  onClick={() => setShowForgot(false)}
                  className="w-full py-2.5 px-4 rounded-xl font-bold text-sm bg-[#E8FF47] text-[#111215] hover:bg-[#D9F938] transition-colors"
                >
                  Back to Sign In
                </button>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Secret Superadmin Portal Modal */}
      <AnimatePresence>
        {showSuperadmin && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              className="w-full max-w-md rounded-2xl bg-[#111215] text-white border border-[#B58CFF]/40 p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-[#B58CFF]/20 text-[#B58CFF] flex items-center justify-center">
                    <ShieldAlert className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">Superadmin Portal</h3>
                    <p className="text-xs text-[#A1A5B0]">Restricted platform control access</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowSuperadmin(false)}
                  className="p-1.5 rounded-lg text-[#A1A5B0] hover:text-white hover:bg-[#1A1C20]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {saError && (
                <div className="mb-4 p-3 rounded-xl bg-[#EF4444]/15 border border-[#EF4444]/40 text-[#EF4444] text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{saError}</span>
                </div>
              )}

              <form onSubmit={handleSuperadminSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#D4D6DC] mb-1.5">
                    Username
                  </label>
                  <input
                    type="text"
                    required
                    value={saUsername}
                    onChange={(e) => setSaUsername(e.target.value)}
                    placeholder="Enter superadmin username"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A1C20] border border-[#272A30] text-white text-sm focus:outline-none focus:border-[#B58CFF]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#D4D6DC] mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#7B808C] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type={showSaPassword ? 'text' : 'password'}
                      required
                      value={saPassword}
                      onChange={(e) => setSaPassword(e.target.value)}
                      placeholder="Enter superadmin password"
                      className="w-full pl-9 pr-10 py-2.5 rounded-xl bg-[#1A1C20] border border-[#272A30] text-white text-sm focus:outline-none focus:border-[#B58CFF]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSaPassword((v) => !v)}
                      aria-label={showSaPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A1A5B0] hover:text-white p-1"
                    >
                      {showSaPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={saLoading}
                  className="w-full py-2.5 px-4 rounded-xl font-bold text-sm bg-[#E8FF47] text-[#111215] hover:bg-[#D9F938] transition-colors disabled:opacity-60"
                >
                  {saLoading ? 'Authenticating...' : 'Enter Control Center'}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LoginPage;
