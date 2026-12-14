import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import Sidebar from '../../components/common/Sidebar';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import AnimatedNumber from '../../components/common/AnimatedNumber';
import {
  Sparkles,
  Video,
  FileText,
  BarChart2,
  Calendar,
  ArrowRight,
  TrendingUp,
  Award,
} from 'lucide-react';
import { fadeUp, staggerContainer } from '../../utils/motion';

const StudentDashboardPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [sessions, setSessions] = useState([]);
  const [progress, setProgress] = useState(null);
  const [templates, setTemplates] = useState([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [sessRes, progRes, tplRes] = await Promise.all([
          api.get('/student/sessions'),
          api.get('/student/progress'),
          api.get('/student/templates'),
        ]);

        if (sessRes.data?.success) setSessions(sessRes.data.data.slice(0, 4));
        if (progRes.data?.success) setProgress(progRes.data.data);
        if (tplRes.data?.success) setTemplates(tplRes.data.data.templates?.slice(0, 3) || []);
      } catch (err) {
        console.warn('Failed to load student dashboard:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const completedSessions = sessions.filter((s) => s.status === 'completed');
  const avgScore = completedSessions.length > 0
    ? (completedSessions.reduce((acc, curr) => acc + (curr.overallScore || 0), 0) / completedSessions.length).toFixed(1)
    : 7.2;

  return (
    <div className="flex min-h-screen bg-pageBg text-textMain selection:bg-brand selection:text-textMain">
      <Sidebar />

      <main className="flex-1 p-6 sm:p-8 space-y-8 overflow-y-auto relative">
        <div className="absolute top-0 right-10 w-96 h-96 bg-lavender-soft blur-[120px] pointer-events-none rounded-full" />

        {/* Welcome Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-textMain tracking-tight">
              Hello, <span className="text-gradient-brand">{user?.name?.split(' ')[0]}</span> 👋
            </h1>
            <p className="text-xs sm:text-sm text-textMuted">
              Welcome back to your interview sandbox. Ready to master your next technical challenge?
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Button
              variant="secondary"
              icon={Video}
              onClick={() => navigate('/student/video-setup')}
            >
              AI Video Room
            </Button>
            <Button
              variant="primary"
              icon={Sparkles}
              onClick={() => navigate('/student/browse')}
            >
              Browse Assessments
            </Button>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner text="Loading your interview command center..." />
        ) : (
          <div className="space-y-8 relative z-10">
            {/* 3 Metric Cards with Animated Numbers */}
            <motion.div
              variants={staggerContainer(0.08)}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-1 sm:grid-cols-3 gap-6"
            >
              <motion.div variants={fadeUp}>
                <Card hover className="p-5 flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-bold text-textMuted uppercase tracking-wider">Interviews Completed</p>
                    <p className="text-2xl sm:text-3xl font-extrabold text-textMain mt-1">
                      <AnimatedNumber value={completedSessions.length} />
                    </p>
                    <p className="text-[11px] text-lavender-deep mt-1">Continuous evaluation</p>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-lavender-soft text-lavender-deep border border-lavender/45 flex items-center justify-center">
                    <FileText className="w-6 h-6" />
                  </div>
                </Card>
              </motion.div>

              <motion.div variants={fadeUp}>
                <Card hover className="p-5 flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-bold text-textMuted uppercase tracking-wider">Average Score</p>
                    <p className="text-2xl sm:text-3xl font-extrabold text-textMain mt-1">
                      {avgScore} <span className="text-xs font-normal text-textMuted">/ 10</span>
                    </p>
                    <p className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-1 flex items-center gap-1">
                      <TrendingUp className="w-3 h-3" /> Based on AI rubric
                    </p>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/70 flex items-center justify-center">
                    <Award className="w-6 h-6" />
                  </div>
                </Card>
              </motion.div>

              <motion.div variants={fadeUp}>
                <Card hover className="p-5 flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-bold text-textMuted uppercase tracking-wider">Weak Areas Flagged</p>
                    <p className="text-2xl sm:text-3xl font-extrabold text-textMain mt-1">
                      <AnimatedNumber value={progress?.weak?.length || 0} />
                    </p>
                    <button
                      onClick={() => navigate('/student/weak-areas')}
                      className="text-[11px] text-amber-700 dark:text-amber-400 font-semibold hover:underline mt-1 block"
                    >
                      View skills radar →
                    </button>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/70 flex items-center justify-center">
                    <BarChart2 className="w-6 h-6" />
                  </div>
                </Card>
              </motion.div>
            </motion.div>

            {/* AI Coach Banner */}
            <Card className="w-full p-6 rounded-2xl bg-[#FAF8FF] dark:bg-[#14161A] text-textMain border border-[#B58CFF]/35 shadow-[0_0_24px_rgba(181,140,255,0.12)] flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#B58CFF]/15 border border-[#B58CFF]/40 text-[#7C4DFF] dark:text-[#B58CFF] text-xs font-semibold">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>AI Learning Coach</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-textMain">
                  Personalized 7-Day Study Plan Available
                </h2>
                <p className="text-xs sm:text-sm text-textMuted leading-relaxed">
                  Our AI analyzed your recent interview attempts and isolated key technical bottlenecks. Follow daily structured drills to raise your target company hiring score.
                </p>
              </div>
              <Button
                variant="primary"
                onClick={() => navigate('/student/study-plan')}
                icon={Calendar}
                className="shrink-0"
              >
                Open 7-Day Plan
              </Button>
            </Card>

            {/* Quick Skills Snapshot & Recommended Templates */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Skills Radar Preview */}
              <Card className="lg:col-span-5 p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-cardBorder pb-3">
                  <div>
                    <h3 className="font-bold text-sm text-textMain">Skill Proficiency Radar</h3>
                    <p className="text-xs text-textMuted">Color-coded skill mastery levels</p>
                  </div>
                  <button
                    onClick={() => navigate('/student/weak-areas')}
                    className="text-xs font-semibold text-lavender-deep hover:text-textMain transition-colors"
                  >
                    All skills →
                  </button>
                </div>

                {!progress?.all || progress.all.length === 0 ? (
                  <p className="text-xs text-textMuted py-8 text-center">
                    Take your first interview round to populate your skills radar.
                  </p>
                ) : (
                  <div className="space-y-3.5">
                    {progress.all.slice(0, 5).map((skill) => (
                      <div key={skill._id} className="space-y-1.5">
                        <div className="flex justify-between text-xs">
                          <span className="font-semibold text-textMain">{skill.skill}</span>
                          <span className="font-bold text-lavender-deep">{skill.avgScore}/10</span>
                        </div>
                        <div className="w-full bg-sectionBg h-2 rounded-full overflow-hidden border border-cardBorder/40">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${(skill.avgScore / 10) * 100}%` }}
                            transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1.0] }}
                            className={`h-full rounded-full ${
                              skill.avgScore < 5
                                ? 'bg-status-danger'
                                : skill.avgScore <= 7
                                ? 'bg-status-warning'
                                : 'bg-status-success'
                            }`}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>

              {/* Recommended Company Assessments */}
              <Card className="lg:col-span-7 p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-cardBorder pb-3">
                  <div>
                    <h3 className="font-bold text-sm text-textMain">Target Company Assessments</h3>
                    <p className="text-xs text-textMuted">Interviews tailored to top hiring company rubrics</p>
                  </div>
                  <button
                    onClick={() => navigate('/student/browse')}
                    className="text-xs font-semibold text-lavender-deep hover:text-textMain transition-colors"
                  >
                    Browse catalog →
                  </button>
                </div>

                <div className="space-y-3">
                  {templates.map((tpl) => (
                    <div
                      key={tpl._id}
                      onClick={() => navigate('/student/browse')}
                      className="p-3.5 bg-sectionBg/60 hover:bg-sectionBg rounded-xl border border-cardBorder flex items-center justify-between cursor-pointer transition-colors group"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs text-textMain group-hover:text-lavender-deep transition-colors">
                            {tpl.title}
                          </span>
                          <Badge variant={tpl.difficulty} size="sm">{tpl.difficulty}</Badge>
                        </div>
                        <p className="text-[11px] text-textMuted">{tpl.role} • {tpl.skills?.slice(0, 3).join(', ')}</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-textMuted group-hover:text-lavender-deep group-hover:translate-x-1 transition-all" />
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default StudentDashboardPage;
