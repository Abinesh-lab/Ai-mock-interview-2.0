import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import { Sparkles, Lock, Mail, AlertCircle, CheckCircle2, Shield, User, Building2, ShieldAlert } from 'lucide-react';

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  // Active Role Tab: 'student' | 'company' | 'admin'
  const [activeTab, setActiveTab] = useState('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const from = location.state?.from?.pathname;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const loggedUser = await login(email, password, activeTab);
      // Role-based redirect
      if (from && from !== '/login') {
        navigate(from, { replace: true });
      } else if (loggedUser.role === 'admin') {
        navigate('/admin', { replace: true });
      } else if (loggedUser.role === 'company') {
        navigate('/company', { replace: true });
      } else {
        navigate('/student', { replace: true });
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.message || 'Login failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  // Demo auto-fill helpers
  const fillCredentials = (role) => {
    setActiveTab(role);
    setErrorMsg('');
    if (role === 'admin') {
      setEmail('admin@mockinterview.com');
      setPassword('Admin@123');
    } else if (role === 'company') {
      setEmail('recruiter@google.com');
      setPassword('Google@123');
    } else {
      setEmail('alex@student.com');
      setPassword('Student@123');
    }
  };

  const tabs = [
    { id: 'student', label: 'Student', icon: User },
    { id: 'company', label: 'Company', icon: Building2 },
    { id: 'admin', label: 'Admin', icon: ShieldAlert },
  ];

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-pageBg text-textMain selection:bg-brand selection:text-charcoal">
      {/* Left Charcoal Brand Panel */}
      <div className="hidden lg:flex lg:col-span-5 bg-brand-panel border-r border-cardBorder text-white p-12 flex-col justify-between relative overflow-hidden">
        {/* Ambient radial glows */}
        <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-lavender/15 blur-[100px] pointer-events-none" />
        <div className="absolute -left-20 bottom-10 w-80 h-80 rounded-full bg-brand/10 blur-[90px] pointer-events-none" />

        {/* Top Logo */}
        <div className="relative z-10">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand to-lavender flex items-center justify-center text-[#0E0F12] shadow-[0_0_20px_rgba(232,255,71,0.35)] group-hover:scale-105 transition-transform">
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="font-extrabold text-xl tracking-tight">
              MockPrep <span className="text-gradient-brand">AI</span>
            </span>
          </Link>
        </div>

        {/* Brand Headline & Highlights */}
        <div className="relative z-10 space-y-6 max-w-md">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-lavender/15 border border-lavender/35 text-lavender-soft text-xs font-semibold backdrop-blur-md">
            <span className="w-1.5 h-1.5 rounded-full bg-brand animate-ping" />
            Intelligent Interview Engine
          </div>

          <h2 className="text-3xl font-extrabold tracking-tight leading-snug">
            Realistic mock interviews that land <span className="text-gradient-brand">dream engineering offers</span>.
          </h2>

          <p className="text-sm text-textMuted leading-relaxed">
            From algorithmic deep-dives to adaptive AI video interviews with real-time speech analytics, prepare in a safe sandbox before stepping into the spotlight.
          </p>

          <div className="space-y-3 pt-4 border-t border-cardBorder/60 text-xs text-slate-300">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Company-aware grading tuned to top tech hiring bars</span>
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Instant feedback with model answers & actionable tips</span>
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Adaptive 7-day study plans anchored in weak skill radar</span>
            </div>
          </div>
        </div>

        {/* Bottom Trust Badge */}
        <div className="relative z-10 text-xs text-textMuted flex items-center gap-2">
          <Shield className="w-4 h-4 text-emerald-400" />
          <span>Strict privacy: video streams remain local in your browser</span>
        </div>
      </div>

      {/* Right Form Area */}
      <div className="lg:col-span-7 flex flex-col justify-center px-4 sm:px-10 lg:px-16 py-12 relative overflow-hidden">
        {/* Soft background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-brand/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-md w-full mx-auto space-y-8 relative z-10">
          {/* Header */}
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-textMain tracking-tight">
              Welcome back
            </h1>
            <p className="text-xs sm:text-sm text-textMuted">
              Sign in to resume interview practice or manage assessments.
            </p>
          </div>

          {/* Quick-fill Demo Helper Bar */}
          <div className="p-3 bg-cardSurface/90 rounded-xl border border-cardBorder text-xs space-y-2 shadow-lg backdrop-blur-sm">
            <p className="font-semibold text-textMain flex items-center gap-1.5 text-[11px] uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-brand-bright" /> Quick-Fill Demo Credentials:
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => fillCredentials('student')}
                className="px-2.5 py-1 rounded-md bg-cardSurface text-lavender-deep border border-cardBorder text-xs font-semibold hover:border-lavender transition-all"
              >
                Student (Alex)
              </button>
              <button
                type="button"
                onClick={() => fillCredentials('company')}
                className="px-2.5 py-1 rounded-md bg-cardSurface text-textMain border border-cardBorder text-xs font-semibold hover:border-lavender transition-all"
              >
                Company (Google)
              </button>
              <button
                type="button"
                onClick={() => fillCredentials('admin')}
                className="px-2.5 py-1 rounded-md bg-cardSurface text-textMain border border-cardBorder text-xs font-semibold hover:border-lavender transition-all"
              >
                Admin
              </button>
            </div>
          </div>

          {/* Role Tabs with Motion layoutId */}
          <div className="flex rounded-xl bg-sectionBg p-1 border border-cardBorder">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setErrorMsg('');
                  }}
                  className={`relative flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-bold rounded-lg transition-colors z-10 ${
                    isActive ? 'text-[#0E0F12]' : 'text-textMuted hover:text-textMain'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 relative z-10" />
                  <span className="relative z-10">{tab.label}</span>
                  {isActive && (
                    <motion.div
                      layoutId="loginTabPill"
                      className="absolute inset-0 bg-brand text-charcoal rounded-lg shadow-[0_0_15px_rgba(232,255,71,0.4)]"
                      transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Error Notice */}
          <AnimatePresence>
            {errorMsg && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="p-3.5 bg-red-950/40 border border-red-800/80 rounded-xl flex items-start gap-2.5 text-xs text-status-danger"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-textMain mb-1.5">
                {activeTab === 'company'
                  ? 'Company Recruiter Email'
                  : activeTab === 'admin'
                  ? 'Administrator Email'
                  : 'Student Email'}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-textMuted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={
                    activeTab === 'admin'
                      ? 'admin@mockinterview.com'
                      : activeTab === 'company'
                      ? 'recruiter@google.com'
                      : 'alex@student.com'
                  }
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-cardSurface border border-cardBorder text-textMain placeholder:text-textMuted/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand transition-all shadow-inner"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-textMain">Password</label>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-textMuted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-cardSurface border border-cardBorder text-textMain placeholder:text-textMuted/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand transition-all shadow-inner"
                />
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={loading}
              className="w-full justify-center"
            >
              Sign in as {activeTab}
            </Button>
          </form>

          {/* Footer link to Register */}
          <div className="text-center pt-2">
            <p className="text-xs text-textMuted">
              Don’t have an account yet?{' '}
              <Link to="/register" className="font-semibold text-lavender-deep hover:underline underline-offset-2">
                Sign up free
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
