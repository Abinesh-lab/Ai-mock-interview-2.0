import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/common/Button';
import { Sparkles, Lock, Mail, User, Building2, AlertCircle, Shield } from 'lucide-react';

const RegisterPage = () => {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [role, setRole] = useState('student');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    companyName: '',
    industry: 'Technology',
    college: '',
    degree: '',
  });

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [approvalNotice, setApprovalNotice] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setApprovalNotice('');
    setLoading(true);

    try {
      const result = await register({
        ...formData,
        role,
      });

      if (result?.requiresApproval) {
        setApprovalNotice(
          result.message ||
            'Registration successful! Your company account is currently pending administrator verification. Once approved, you will be able to log in and create interview templates.'
        );
      } else {
        navigate('/student');
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.message || 'Registration failed. Please check your details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-pageBg text-textMain selection:bg-brand selection:text-charcoal">
      {/* Left Charcoal Brand Panel */}
      <div className="hidden lg:flex lg:col-span-5 bg-brand-panel border-r border-cardBorder text-white p-12 flex-col justify-between relative overflow-hidden">
        {/* Ambient radial glows */}
        <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-lavender/15 blur-[100px] pointer-events-none" />
        <div className="absolute -left-20 bottom-10 w-80 h-80 rounded-full bg-brand/10 blur-[90px] pointer-events-none" />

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

        <div className="relative z-10 space-y-6 max-w-md">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-lavender/15 border border-lavender/35 text-lavender-soft text-xs font-semibold backdrop-blur-md">
            <span className="w-1.5 h-1.5 rounded-full bg-brand animate-ping" />
            Free Technical Preparation
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight leading-snug">
            Elevate your interview game with <span className="text-gradient-brand">continuous AI coaching</span>.
          </h2>
          <p className="text-sm text-textMuted leading-relaxed">
            Create your account to unlock interactive speech drills, resume-anchored video questions, and our automated 7-day study plan.
          </p>

          <div className="p-4 bg-sectionBg/80 rounded-xl border border-cardBorder text-xs text-textMuted space-y-2 backdrop-blur-sm">
            <p className="font-semibold text-white flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-brand-bright" /> For Students:
            </p>
            <p>Immediate access to all course tracks, AI video room, and color-coded skill weakness radar.</p>
            <p className="font-semibold text-white pt-2 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-brand-bright" /> For Hiring Companies:
            </p>
            <p>Publish custom interview templates, generate AI question banks, and review top candidates.</p>
          </div>
        </div>

        <div className="relative z-10 text-xs text-textMuted flex items-center gap-2">
          <Shield className="w-4 h-4 text-emerald-400" />
          <span>Enterprise-grade security • Zero spam guarantee</span>
        </div>
      </div>

      {/* Right Registration Form */}
      <div className="lg:col-span-7 flex flex-col justify-center px-4 sm:px-10 lg:px-16 py-12 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-brand/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-md w-full mx-auto space-y-8 relative z-10">
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-textMain tracking-tight">
              Create your account
            </h1>
            <p className="text-xs sm:text-sm text-textMuted">
              Join thousands of candidates mastering technical and behavioral interviews.
            </p>
          </div>

          {/* Account Role Selector with Motion */}
          <div className="flex rounded-xl bg-sectionBg p-1 border border-cardBorder">
            <button
              type="button"
              onClick={() => setRole('student')}
              className={`relative flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold rounded-lg transition-colors z-10 ${
                role === 'student' ? 'text-[#0E0F12]' : 'text-textMuted hover:text-textMain'
              }`}
            >
              <User className="w-3.5 h-3.5 relative z-10" />
              <span className="relative z-10">Student Candidate</span>
              {role === 'student' && (
                <motion.div
                  layoutId="registerTabPill"
                  className="absolute inset-0 bg-brand text-charcoal rounded-lg shadow-[0_0_15px_rgba(232,255,71,0.4)]"
                  transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                />
              )}
            </button>
            <button
              type="button"
              onClick={() => setRole('company')}
              className={`relative flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold rounded-lg transition-colors z-10 ${
                role === 'company' ? 'text-[#0E0F12]' : 'text-textMuted hover:text-textMain'
              }`}
            >
              <Building2 className="w-3.5 h-3.5 relative z-10" />
              <span className="relative z-10">Hiring Company</span>
              {role === 'company' && (
                <motion.div
                  layoutId="registerTabPill"
                  className="absolute inset-0 bg-brand text-charcoal rounded-lg shadow-[0_0_15px_rgba(232,255,71,0.4)]"
                  transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                />
              )}
            </button>
          </div>

          {/* Pending Approval Notice */}
          <AnimatePresence>
            {approvalNotice && (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                className="p-4 bg-amber-950/40 border border-amber-800/80 rounded-xl flex items-start gap-3 text-xs text-amber-200"
              >
                <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-semibold text-textMain">Application Under Review</p>
                  <p className="leading-relaxed">{approvalNotice}</p>
                  <Link to="/login" className="inline-block mt-2 font-semibold text-lavender-deep hover:underline">
                    Return to Login
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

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

          {/* Registration Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-textMain mb-1.5">Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 text-textMuted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Alex Chen"
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-cardSurface border border-cardBorder text-textMain placeholder:text-textMuted/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand transition-all shadow-inner"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-textMain mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-textMuted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder={role === 'company' ? 'recruiter@company.com' : 'alex@university.edu'}
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-cardSurface border border-cardBorder text-textMain placeholder:text-textMuted/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand transition-all shadow-inner"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-textMain mb-1.5">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-textMuted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Minimum 6 characters"
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-cardSurface border border-cardBorder text-textMain placeholder:text-textMuted/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand transition-all shadow-inner"
                />
              </div>
            </div>

            {/* Conditional Role Fields */}
            {role === 'student' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-xs font-semibold text-textMain mb-1.5">College / Univ</label>
                  <input
                    type="text"
                    value={formData.college}
                    onChange={(e) => setFormData({ ...formData, college: e.target.value })}
                    placeholder="e.g. Stanford University"
                    className="w-full px-3.5 py-2.5 text-sm bg-cardSurface border border-cardBorder text-textMain placeholder:text-textMuted/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-textMain mb-1.5">Degree / Major</label>
                  <input
                    type="text"
                    value={formData.degree}
                    onChange={(e) => setFormData({ ...formData, degree: e.target.value })}
                    placeholder="e.g. B.S. Computer Science"
                    className="w-full px-3.5 py-2.5 text-sm bg-cardSurface border border-cardBorder text-textMain placeholder:text-textMuted/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand transition-all"
                  />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-xs font-semibold text-textMain mb-1.5">Company Name</label>
                  <input
                    type="text"
                    required
                    value={formData.companyName}
                    onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                    placeholder="e.g. Stripe, Inc."
                    className="w-full px-3.5 py-2.5 text-sm bg-cardSurface border border-cardBorder text-textMain placeholder:text-textMuted/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-textMain mb-1.5">Industry</label>
                  <select
                    value={formData.industry}
                    onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm bg-cardSurface border border-cardBorder text-textMain rounded-xl focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand transition-all"
                  >
                    <option value="Technology">Technology</option>
                    <option value="Fintech">Fintech</option>
                    <option value="E-Commerce">E-Commerce</option>
                    <option value="AI / Robotics">AI / Robotics</option>
                    <option value="Healthcare">Healthcare</option>
                  </select>
                </div>
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={loading}
              className="w-full justify-center mt-2"
            >
              Complete Registration
            </Button>
          </form>

          {/* Footer link to Login */}
          <div className="text-center pt-2">
            <p className="text-xs text-textMuted">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-lavender-deep hover:underline underline-offset-2">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
