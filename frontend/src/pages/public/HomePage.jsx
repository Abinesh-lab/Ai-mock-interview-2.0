import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform, useSpring, useReducedMotion } from 'motion/react';
import Lenis from 'lenis';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import ScrollProgress from '../../components/common/ScrollProgress';
import HeroShowcase from '../../components/home/HeroShowcase';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import AnimatedNumber from '../../components/common/AnimatedNumber';
import {
  Sparkles,
  ArrowRight,
  Video,
  CheckCircle2,
  TrendingUp,
  Building2,
  ShieldCheck,
} from 'lucide-react';
import {
  fadeUp,
  fadeIn,
  scaleIn,
  slideFromLeft,
  slideFromRight,
  staggerContainer,
  wordStagger,
  wordVariant,
} from '../../utils/motion';

const HomePage = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const shouldReduceMotion = useReducedMotion();
  const [courses, setCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(true);

  // Initialize Lenis smooth scroll (disabled when reduced motion is preferred)
  useEffect(() => {
    if (shouldReduceMotion) return;

    const lenis = new Lenis({
      duration: 1.0,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    let animationFrameId;
    function raf(time) {
      lenis.raf(time);
      animationFrameId = requestAnimationFrame(raf);
    }
    animationFrameId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(animationFrameId);
      lenis.destroy();
    };
  }, [shouldReduceMotion]);

  // Fetch courses from DB
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await api.get('/public/courses');
        if (res.data?.success) {
          setCourses(res.data.data.slice(0, 6));
        }
      } catch (err) {
        console.warn('Failed to load courses:', err);
      } finally {
        setLoadingCourses(false);
      }
    };
    fetchCourses();
  }, []);

  const handleStartPractice = () => {
    if (!isAuthenticated) {
      navigate('/login');
    } else if (user?.role === 'student') {
      navigate('/student/browse');
    } else {
      navigate('/courses');
    }
  };

  const handleStartVideo = () => {
    if (!isAuthenticated) {
      navigate('/login');
    } else if (user?.role === 'student') {
      navigate('/student/video-setup');
    } else {
      navigate('/login');
    }
  };

  // Gentle Hero Parallax (no abrupt fade-out gap)
  const heroRef = useRef(null);
  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const heroY = useTransform(heroScrollProgress, [0, 1], [0, 28]);
  const heroOpacity = useTransform(heroScrollProgress, [0, 1], [1, 0.72]);

  // "How it works" scroll-driven progress & connector line
  const howItWorksRef = useRef(null);
  const { scrollYProgress: howScrollProgress } = useScroll({
    target: howItWorksRef,
    offset: ['start center', 'end center'],
  });
  const howLineScale = useSpring(howScrollProgress, { stiffness: 300, damping: 30 });

  // Headline words for staggered reveal
  const headlinePart1 = 'Practice the interview'.split(' ');
  const headlinePart2 = 'before the real one'.split(' ');

  return (
    <div className="min-h-screen bg-transparent text-textMain selection:bg-brand selection:text-charcoal relative overflow-x-hidden">
      {/* 1. Scroll Progress Bar (Fixed at top) */}
      <ScrollProgress />

      {/* 2. Animated Sticky Navbar */}
      <Navbar />

      {/* 3. Hero Section (Compact Editorial Spacing — flows directly into Section 2) */}
      <section
        id="hero"
        ref={heroRef}
        className="relative z-10 pt-24 pb-8 lg:pt-28 lg:pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full flex items-center"
      >
        <motion.div
          style={shouldReduceMotion ? undefined : { y: heroY, opacity: heroOpacity }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center w-full"
        >
          {/* Hero Left Content */}
          <div className="lg:col-span-6 space-y-6">
            <motion.div
              variants={fadeIn}
              initial="hidden"
              animate="visible"
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-lavender-soft border border-lavender/45 text-lavender-deep text-xs font-semibold shadow-xs"
            >
              <Sparkles className="w-4 h-4 text-lavender-mid" />
              <span>Free Next-Gen AI Mock Interview Platform</span>
            </motion.div>

            {/* Word-by-word staggered reveal */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.12] text-textMain">
              <motion.span
                variants={wordStagger}
                initial="hidden"
                animate="visible"
                className="inline-block mr-2"
              >
                {headlinePart1.map((word, i) => (
                  <motion.span key={i} variants={wordVariant} className="inline-block mr-3">
                    {word}
                  </motion.span>
                ))}
              </motion.span>
              <br />
              <motion.span
                variants={wordStagger}
                initial="hidden"
                animate="visible"
                className="inline-block"
              >
                {headlinePart2.map((word, i) => (
                  <motion.span
                    key={i}
                    variants={wordVariant}
                    className={`inline-block mr-3 ${i >= 2 ? 'lemon-highlight text-textMain' : 'text-gradient-brand'}`}
                  >
                    {word}
                  </motion.span>
                ))}
              </motion.span>
            </h1>

            <motion.p
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              transition={{ delay: 0.35 }}
              className="text-base sm:text-lg text-textMuted max-w-2xl leading-relaxed"
            >
              Ace technical and behavioral rounds tailored to specific companies, your exact domain, and your uploaded resume. Our adaptive AI asks realistic questions by text or video, evaluates every answer, highlights weak spots, and builds your custom 7-day study plan.
            </motion.p>

            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              transition={{ delay: 0.5 }}
              className="flex flex-wrap items-center gap-4 pt-2"
            >
              <Button
                size="lg"
                variant="primary"
                icon={Sparkles}
                onClick={handleStartPractice}
              >
                Start free practice
              </Button>
              <Button
                size="lg"
                variant="secondary"
                icon={Video}
                onClick={handleStartVideo}
              >
                Try a video interview
              </Button>
            </motion.div>

            {/* Proof Points */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              transition={{ delay: 0.65 }}
              className="pt-5 flex flex-wrap items-center gap-6 text-xs text-textMuted border-t border-cardBorder"
            >
              <span className="flex items-center gap-1.5 font-medium text-textMain">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                No credit card required
              </span>
              <span className="flex items-center gap-1.5 font-medium text-textMain">
                <CheckCircle2 className="w-4 h-4 text-lavender-deep" />
                Google, Amazon & Meta styles
              </span>
              <span className="flex items-center gap-1.5 font-medium text-textMain">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                Speech & eye-contact feedback
              </span>
            </motion.div>
          </div>

          {/* Hero Right: Modern 3D Glassmorphic AI Mock Interview Showcase */}
          <div className="lg:col-span-6">
            <HeroShowcase />
          </div>
        </motion.div>
      </section>

      {/* Hairline Divider (Transparent — keeps ambient background 100% continuous) */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-px bg-gradient-to-r from-transparent via-lavender/35 to-transparent" />
      </div>

      {/* 4. "How it Works" Section */}
      <section
        id="how-it-works"
        ref={howItWorksRef}
        className="relative z-10 py-12 lg:py-16 bg-transparent"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            className="text-center max-w-3xl mx-auto mb-12 space-y-3"
          >
            <Badge variant="lavender">Simple 3-Step Process</Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-textMain tracking-tight">
              How <span className="lemon-highlight">MockPrep AI</span> prepares you
            </h2>
            <p className="text-sm text-textMuted">
              Built by experienced engineers to simulate real tech hiring loops from initial screening to video deep-dives.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Scroll progress connector line for desktop */}
            <div className="hidden md:block absolute top-1/2 left-12 right-12 h-[2px] bg-cardBorder -translate-y-6 z-0">
              <motion.div
                style={{ scaleX: howLineScale }}
                className="h-full bg-gradient-to-r from-brand via-lavender-mid to-brand origin-left"
              />
            </div>

            {/* Step 1 */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.3 }}
              custom={{ delay: 0.08 }}
              className="relative z-10"
            >
              <Card hover className="text-center p-8 space-y-4 h-full flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="w-12 h-12 mx-auto rounded-full bg-brand text-charcoal border border-charcoal/15 flex items-center justify-center font-extrabold text-lg shadow-glow-lemon">
                    1
                  </div>
                  <h3 className="font-bold text-lg text-textMain">Choose your interview</h3>
                  <p className="text-xs text-textMuted leading-relaxed">
                    Select from popular domain courses, target company templates (Google, Amazon, Stripe), or upload your resume for custom project deep-dives.
                  </p>
                </div>
                <div className="text-[11px] font-semibold text-lavender-deep pt-2">
                  Tailored Company Rubric
                </div>
              </Card>
            </motion.div>

            {/* Step 2 */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.3 }}
              custom={{ delay: 0.2 }}
              className="relative z-10"
            >
              <Card hover className="text-center p-8 space-y-4 h-full flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="w-12 h-12 mx-auto rounded-full bg-lavender-soft border border-lavender text-lavender-deep flex items-center justify-center font-extrabold text-lg shadow-glow-sm">
                    2
                  </div>
                  <h3 className="font-bold text-lg text-textMain">Answer by text or video</h3>
                  <p className="text-xs text-textMuted leading-relaxed">
                    Simulate timed text technical rounds with speech recognition, or enter the interactive AI video room where the avatar speaks questions and analyzes your pace.
                  </p>
                </div>
                <div className="text-[11px] font-semibold text-lavender-deep pt-2">
                  Speech & Presence Analysis
                </div>
              </Card>
            </motion.div>

            {/* Step 3 */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.3 }}
              custom={{ delay: 0.32 }}
              className="relative z-10"
            >
              <Card hover className="text-center p-8 space-y-4 h-full flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="w-12 h-12 mx-auto rounded-full bg-charcoal dark:bg-brand text-brand dark:text-charcoal border border-charcoal/15 flex items-center justify-center font-extrabold text-lg shadow-sm">
                    3
                  </div>
                  <h3 className="font-bold text-lg text-textMain">Improve what is weak</h3>
                  <p className="text-xs text-textMuted leading-relaxed">
                    Receive instant question-by-question scoring, color-coded skill weakness radars, and an automated 7-day study plan to turn weaknesses into strengths.
                  </p>
                </div>
                <div className="text-[11px] font-semibold text-lavender-deep pt-2">
                  Targeted 7-Day Plan
                </div>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Hairline Divider */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-px bg-gradient-to-r from-transparent via-cardBorder to-transparent" />
      </div>

      {/* 5. Popular Courses Section */}
      <section id="courses" className="relative z-10 py-12 lg:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full bg-transparent">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div className="space-y-2">
            <Badge variant="lavender">Curated Tracks</Badge>
            <h2 className="text-3xl font-extrabold text-textMain tracking-tight">Popular interview courses</h2>
            <p className="text-sm text-textMuted">Curated question curriculums modeled after top engineering hiring bars.</p>
          </div>
          <Button variant="secondary" onClick={() => navigate('/courses')}>
            View all courses & categories
          </Button>
        </div>

        {loadingCourses ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-64 bg-cardSurface animate-pulse rounded-card border border-cardBorder" />
            ))}
          </div>
        ) : (
          <motion.div
            variants={staggerContainer(0.1)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {courses.map((course) => (
              <motion.div
                key={course._id || course.slug}
                variants={fadeUp}
                whileHover={shouldReduceMotion ? undefined : { y: -6, transition: { type: 'spring', stiffness: 350, damping: 25 } }}
              >
                <Card hover className="flex flex-col justify-between h-full p-6 group">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Badge variant={course.category === 'video' ? 'lavender' : 'default'}>
                        {course.category}
                      </Badge>
                      <Badge variant={course.difficulty}>{course.difficulty}</Badge>
                    </div>
                    <h3 className="font-bold text-lg text-textMain group-hover:text-lavender-deep transition-colors">
                      {course.title}
                    </h3>
                    <p className="text-xs text-textMuted line-clamp-3 leading-relaxed">
                      {course.description}
                    </p>
                  </div>

                  <div className="pt-6 mt-4 border-t border-cardBorder flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-textMuted">
                      {course.skills?.length || 4} Core Topics
                    </span>
                    <button
                      onClick={handleStartPractice}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-textMain hover:text-lavender-deep transition-colors"
                    >
                      Start course <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        )}
      </section>

      {/* Hairline Divider */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-px bg-gradient-to-r from-transparent via-lavender/35 to-transparent" />
      </div>

      {/* 6. About Us Section */}
      <section id="about" className="relative z-10 py-12 lg:py-16 bg-transparent overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Left Column */}
            <motion.div
              variants={slideFromLeft}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.3 }}
              className="lg:col-span-5 space-y-4"
            >
              <Badge variant="lavender">Our Mission</Badge>
              <h3 className="text-3xl font-extrabold text-textMain tracking-tight">
                Built to democratize high-stakes tech interview prep
              </h3>
              <p className="text-sm text-textMuted leading-relaxed">
                Technical interviews are often opaque, stressful, and heavily biased toward candidates with expensive private tutoring. MockPrep AI levels the playing field.
              </p>

              <div className="p-4 bg-cardSurface rounded-xl border border-dashed border-lavender/50 text-xs text-textMuted leading-relaxed space-y-2 shadow-xs">
                <p className="font-semibold text-lavender-deep uppercase tracking-wider text-[11px]">
                  Team Story & Engineering Journey
                </p>
                <p className="text-textMain/85">
                  "We founded MockPrep AI with a simple belief: every aspiring engineer deserves world-class interview coaching. By combining open-source AI models, real-time speech analytics, and resume-anchored questioning, we provide students with the honest, detailed feedback needed to bridge classroom theory to enterprise software engineering."
                </p>
              </div>

              {/* Real count-up metric counters */}
              <div className="pt-4 grid grid-cols-3 gap-4 border-t border-cardBorder">
                <div>
                  <p className="text-2xl font-black text-textMain">
                    <AnimatedNumber value={6} />
                  </p>
                  <p className="text-[11px] text-textMuted font-medium">Curated Tracks</p>
                </div>
                <div>
                  <p className="text-2xl font-black text-lavender-deep">
                    <AnimatedNumber value={100} suffix="%" />
                  </p>
                  <p className="text-[11px] text-textMuted font-medium">Browser Private</p>
                </div>
                <div>
                  <p className="text-2xl font-black text-textMain">
                    <span className="lemon-highlight">
                      <AnimatedNumber value={0} prefix="$" />
                    </span>
                  </p>
                  <p className="text-[11px] text-textMuted font-medium">Free Access</p>
                </div>
              </div>
            </motion.div>

            {/* Right Column: Value Cards */}
            <motion.div
              variants={slideFromRight}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.3 }}
              className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-6"
            >
              {/* Value 1 */}
              <Card hover className="p-6 space-y-3">
                <div className="w-10 h-10 rounded-lg bg-lavender-soft border border-lavender/45 text-lavender-deep flex items-center justify-center">
                  <Building2 className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-base text-textMain">Company-Specific</h4>
                <p className="text-xs text-textMuted leading-relaxed">
                  Practice questions tailored specifically to Google’s system design criteria, Amazon’s Leadership Principles, or startup full-stack speed.
                </p>
              </Card>

              {/* Value 2 */}
              <Card hover className="p-6 space-y-3">
                <div className="w-10 h-10 rounded-lg bg-brand text-charcoal border border-charcoal/15 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-base text-textMain">Honest AI Feedback</h4>
                <p className="text-xs text-textMuted leading-relaxed">
                  No empty praise. Every answer receives rigorous analysis: concrete strengths, weaknesses, model executive answers, and actionable tips.
                </p>
              </Card>

              {/* Value 3 */}
              <Card hover className="p-6 space-y-3">
                <div className="w-10 h-10 rounded-lg bg-lavender-soft border border-lavender/45 text-lavender-deep flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-base text-textMain">Private by Default</h4>
                <p className="text-xs text-textMuted leading-relaxed">
                  Video and audio stay strictly in your browser. Resumes are parsed in memory and raw files deleted immediately. Share reports only if you choose.
                </p>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Hairline Divider */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-px bg-gradient-to-r from-transparent via-cardBorder to-transparent" />
      </div>

      {/* 7. Call To Action Banner */}
      <section id="cta" className="relative z-10 py-12 lg:py-16 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto w-full bg-transparent">
        <motion.div
          variants={scaleIn}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          className="relative rounded-3xl p-10 sm:p-14 text-center bg-charcoal text-white border border-lavender/35 shadow-[0_24px_60px_-15px_rgba(17,18,21,0.35)] space-y-6 overflow-hidden"
        >
          {/* Subtle glow highlight behind CTA */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-32 bg-lavender/20 blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-72 h-24 bg-brand/15 blur-3xl pointer-events-none" />

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-lavender/40 text-lavender text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-brand" />
            <span>Join thousands of prepared candidates</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Ready to turn interview anxiety into <span className="text-brand">confidence?</span>
          </h2>

          <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Get started in less than 60 seconds. Take your first text or video interview, discover your exact skill scores, and prepare with purpose.
          </p>

          <div className="pt-2 flex flex-wrap justify-center gap-4">
            <Button
              size="lg"
              variant="primary"
              onClick={() => navigate('/register')}
            >
              Create free student account
            </Button>
            <Button
              size="lg"
              variant="secondary"
              onClick={() => navigate('/login')}
            >
              Sign in to practice
            </Button>
          </div>
        </motion.div>
      </section>

      {/* 8. Footer */}
      <Footer />
    </div>
  );
};

export default HomePage;
