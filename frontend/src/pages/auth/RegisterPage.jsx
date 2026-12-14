import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  User,
  Mail,
  Lock,
  KeyRound,
  ArrowRight,
  GraduationCap,
  BookOpen,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import ThemeToggle from '../../components/common/ThemeToggle';

const ROLE_TABS = [
  { id: 'student', label: 'Student', icon: GraduationCap },
  { id: 'teacher', label: 'Teacher', icon: BookOpen },
];

const RegisterPage = () => {
  const { sendSignupOtp, verifySignupOtp } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState('student');
  const [step, setStep] = useState('details'); // 'details' | 'otp'
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    if (!name.trim() || !username.trim() || !email.trim() || password.length < 6) {
      setError('Please fill all fields (password must be at least 6 characters).');
      return;
    }
    setLoading(true);
    try {
      const res = await sendSignupOtp({
        email: email.trim(),
        username: username.trim(),
        role,
      });
      setStep('otp');
      setInfo(res.message || 'Verification OTP sent to your email.');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyAndCreate = async (e) => {
    e.preventDefault();
    setError('');
    if (otp.trim().length !== 6) {
      setError('Please enter the 6-digit OTP from your email.');
      return;
    }
    setLoading(true);
    try {
      await verifySignupOtp({
        name: name.trim(),
        username: username.trim(),
        email: email.trim(),
        password,
        otp: otp.trim(),
        role,
      });
      navigate('/student/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'OTP verification failed.');
    } finally {
      setLoading(false);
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
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#E8FF47] text-[#111215] flex items-center justify-center shadow-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="text-xl font-bold tracking-tight text-white">
              MockPrep <span className="text-[#B58CFF]">AI</span>
            </span>
          </Link>

          <Link
            to="/login"
            className="text-xs font-semibold px-3.5 py-2 rounded-lg border border-[#272A30] text-[#D4D6DC] hover:text-white hover:border-[#B58CFF] transition-colors"
          >
            Sign in
          </Link>
        </div>

        <div className="relative z-10 my-12 lg:my-0">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-[#E8FF47]/15 text-[#E8FF47] border border-[#E8FF47]/30 mb-6">
            Real Email OTP Verification
          </span>
          <h1 className="text-3xl sm:text-4xl xl:text-5xl font-extrabold tracking-tight leading-tight text-white">
            Create your free
            <br />
            <span className="text-[#B58CFF]">MockPrep AI account.</span>
          </h1>
          <p className="mt-4 text-sm sm:text-base text-[#A1A5B0] max-w-lg leading-relaxed">
            New Student and Teacher accounts are verified with a real 6-digit code sent to your
            email address.
          </p>
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs text-[#7B808C]">
          <span>© {new Date().getFullYear()} MockPrep AI</span>
          <span>Charcoal • Lemon • Electric Lavender</span>
        </div>
      </div>

      {/* Right Sign Up Form */}
      <div className="lg:col-span-6 flex flex-col justify-between p-6 sm:p-10 lg:p-14 xl:p-16 bg-pageBg">
        <div className="flex items-center justify-end">
          <ThemeToggle />
        </div>

        <div className="w-full max-w-md mx-auto my-auto py-8">
          <div className="mb-6">
            <h2 className="text-2xl sm:text-3xl font-bold text-textMain tracking-tight">
              Sign up free
            </h2>
            <p className="mt-1.5 text-sm text-textMuted">
              {step === 'details'
                ? 'Choose your role and enter your details to receive a verification OTP.'
                : `Enter the 6-digit code sent to ${email}`}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 p-1.5 rounded-xl bg-sectionBg border border-borderCol mb-6">
            {ROLE_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = role === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  disabled={step === 'otp'}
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

          {info && (
            <div className="mb-4 p-3.5 rounded-xl bg-[#B58CFF]/15 border border-[#B58CFF]/40 text-textMain text-sm flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#9E72FF]" />
              <span>{info}</span>
            </div>
          )}

          {step === 'details' ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-textMuted mb-1">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-textMuted absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Johnson"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-borderCol focus:outline-none focus:border-[#B58CFF]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-textMuted mb-1">Username</label>
                <div className="relative">
                  <User className="w-4 h-4 text-textMuted absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="alex_j"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-borderCol focus:outline-none focus:border-[#B58CFF]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-textMuted mb-1">Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-textMuted absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex@example.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-borderCol focus:outline-none focus:border-[#B58CFF]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-textMuted mb-1">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-textMuted absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-borderCol focus:outline-none focus:border-[#B58CFF]"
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
                {loading ? 'Sending OTP...' : 'Send OTP to Email'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyAndCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-textMuted mb-1">
                  6-Digit Verification OTP
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-textMuted absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="Enter 6-digit code"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-borderCol tracking-[0.3em] font-mono text-lg placeholder:tracking-normal placeholder:text-sm focus:outline-none focus:border-[#B58CFF]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 rounded-xl font-bold text-sm bg-[#E8FF47] text-[#111215] hover:bg-[#D9F938] transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {loading ? 'Verifying...' : 'Verify OTP & Create Account'}
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setStep('details');
                  setOtp('');
                  setError('');
                  setInfo('');
                }}
                className="w-full py-2 text-xs font-semibold text-textMuted hover:text-textMain"
              >
                Edit details or resend OTP
              </button>
            </form>
          )}

          <p className="mt-6 text-center text-sm text-textMuted">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-[#9E72FF] hover:underline">
              Sign in
            </Link>
          </p>
        </div>

        <div className="text-center text-xs text-textMuted">
          Real Email OTP verification powered by Nodemailer SMTP
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
