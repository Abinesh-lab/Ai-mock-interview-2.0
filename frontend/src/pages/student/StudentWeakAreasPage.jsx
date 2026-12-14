import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import api from '../../api/axios';
import { useTheme } from '../../context/ThemeContext';
import Sidebar from '../../components/common/Sidebar';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  Sparkles,
  Calendar,
  Play,
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';

const StudentWeakAreasPage = () => {
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const [progressData, setProgressData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generatingPlan, setGeneratingPlan] = useState(false);
  const [notice, setNotice] = useState('');

  const fetchProgress = async () => {
    setLoading(true);
    try {
      const res = await api.get('/student/progress');
      if (res.data?.success) {
        setProgressData(res.data.data);
      }
    } catch (err) {
      console.warn('Failed to load skill progress:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProgress();
  }, []);

  const handleGeneratePlan = async () => {
    setGeneratingPlan(true);
    setNotice('');
    try {
      const res = await api.post('/student/study-plan', {
        role: 'Full Stack Software Engineer',
      });
      if (res.data?.success) {
        navigate('/student/study-plan');
      }
    } catch (err) {
      setNotice('Failed to generate study plan.');
    } finally {
      setGeneratingPlan(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-pageBg text-textMain selection:bg-brand selection:text-textMain">
      <Sidebar />

      <main className="flex-1 w-full p-6 sm:p-8 lg:p-10 space-y-6 overflow-y-auto relative">
        <div className="absolute top-0 right-10 w-96 h-96 bg-lavender-soft blur-[120px] pointer-events-none rounded-full" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-textMain tracking-tight">
              Weak Areas & <span className="text-gradient-brand">Skill Proficiency Radar</span>
            </h1>
            <p className="text-xs sm:text-sm text-textMuted mt-1">
              Real-time skill diagnostics aggregated from all your text and video interview attempts.
            </p>
          </div>
          <Button
            variant="primary"
            icon={Calendar}
            loading={generatingPlan}
            onClick={handleGeneratePlan}
            className="self-start sm:self-auto"
          >
            Generate 7-Day Study Plan
          </Button>
        </div>

        {notice && (
          <div className="p-3.5 bg-lavender-soft border border-lavender/45 rounded-xl text-xs text-lavender-deep relative z-10">
            {notice}
          </div>
        )}

        {loading ? (
          <LoadingSpinner text="Computing skill analytics..." />
        ) : (
          <div className="space-y-6 relative z-10">
            {/* AI Coach Card */}
            <Card className="w-full p-6 rounded-2xl bg-[#FAF8FF] dark:bg-[#14161A] text-textMain border border-[#B58CFF]/35 shadow-[0_0_24px_rgba(181,140,255,0.12)] flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#B58CFF]/15 border border-[#B58CFF]/40 text-[#7C4DFF] dark:text-[#B58CFF] text-xs font-semibold">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>AI Learning Coach</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-textMain">
                  MockPrep AI Learning Coach
                </h2>
                <p className="text-xs sm:text-sm text-textMuted leading-relaxed">
                  We have detected {progressData?.weak?.length || 0} skills currently performing below the 5.0 benchmark. Focusing your practice on these targeted areas yields the fastest hiring readiness improvement.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Button
                  variant="primary"
                  icon={Calendar}
                  loading={generatingPlan}
                  onClick={handleGeneratePlan}
                >
                  Generate 7-day study plan
                </Button>
                <Button
                  variant="secondary"
                  icon={Play}
                  onClick={() => navigate('/student/browse')}
                >
                  Practice weak skills
                </Button>
              </div>
            </Card>

            {/* Color-Coded Skill Score Bars */}
            <Card className="p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-cardBorder pb-3 gap-2">
                <div>
                  <h3 className="font-bold text-base text-textMain">Skill Mastery Breakdown</h3>
                  <p className="text-xs text-textMuted">Scores 0-10 derived from continuous evaluation</p>
                </div>

                {/* Color Legend */}
                <div className="flex items-center gap-4 text-xs font-semibold">
                  <span className="flex items-center gap-1.5 text-status-danger">
                    <span className="w-2.5 h-2.5 rounded-full bg-status-danger" /> Weak (&lt; 5.0)
                  </span>
                  <span className="flex items-center gap-1.5 text-status-warning">
                    <span className="w-2.5 h-2.5 rounded-full bg-status-warning" /> Moderate (5.0 - 7.0)
                  </span>
                  <span className="flex items-center gap-1.5 text-status-success">
                    <span className="w-2.5 h-2.5 rounded-full bg-status-success" /> Strong (&gt; 7.0)
                  </span>
                </div>
              </div>

              {!progressData?.all || progressData.all.length === 0 ? (
                <div className="text-center py-8 text-xs text-textMuted">
                  No interview results recorded yet. Complete an interview to generate your radar.
                </div>
              ) : (
                <div className="space-y-5">
                  {progressData.all.map((item) => {
                    const isWeak = item.avgScore < 5;
                    return (
                      <div
                        key={item._id}
                        className={`space-y-1.5 p-3 rounded-xl transition-all ${
                          isWeak ? 'bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/70 animate-pulse-weak' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-textMain">{item.skill}</span>
                            <span className="text-[11px] text-textMuted">({item.attempts} attempts)</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <Badge variant={item.weaknessLevel}>{item.weaknessLevel}</Badge>
                            <span className="font-extrabold text-sm text-lavender-deep">{item.avgScore}/10</span>
                          </div>
                        </div>

                        <div className="w-full bg-sectionBg h-2.5 rounded-full overflow-hidden border border-cardBorder/40">
                          <motion.div
                            initial={{ width: 0 }}
                            whileInView={{ width: `${Math.min(100, (item.avgScore / 10) * 100)}%` }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1.0] }}
                            className={`h-full rounded-full ${
                              item.avgScore < 5
                                ? 'bg-status-danger'
                                : item.avgScore <= 7
                                ? 'bg-status-warning'
                                : 'bg-status-success'
                            }`}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>

            {/* Score Progress Trend Line Chart (Recharts) */}
            <Card className="p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-cardBorder pb-3">
                <div>
                  <h3 className="font-bold text-base text-textMain">Score Progression Trend</h3>
                  <p className="text-xs text-textMuted">Performance trajectory across historical interview attempts</p>
                </div>
                <Badge variant="lavender">Historical Trajectory</Badge>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={
                      progressData?.trend && progressData.trend.length > 0
                        ? progressData.trend
                        : [
                            { date: 'Day 1', score: 5.5 },
                            { date: 'Day 3', score: 6.2 },
                            { date: 'Day 5', score: 7.0 },
                            { date: 'Day 7', score: 7.8 },
                            { date: 'Day 9', score: 8.5 },
                          ]
                    }
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#2A2E39' : '#E5E3EE'} vertical={false} />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: isDark ? '#9CA3AF' : '#525560' }} axisLine={{ stroke: isDark ? '#2A2E39' : '#E5E3EE' }} />
                    <YAxis domain={[0, 10]} tick={{ fontSize: 11, fill: isDark ? '#9CA3AF' : '#525560' }} axisLine={{ stroke: isDark ? '#2A2E39' : '#E5E3EE' }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: isDark ? '#1A1D24' : '#FFFFFF',
                        borderRadius: '12px',
                        border: `1px solid ${isDark ? '#2A2E39' : '#E5E3EE'}`,
                        color: isDark ? '#F4F5F7' : '#111215',
                        fontSize: '12px',
                        boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="score"
                      stroke={isDark ? '#B58CFF' : '#9E72FF'}
                      strokeWidth={3}
                      dot={{ r: 4, fill: '#E8FF47', stroke: isDark ? '#B58CFF' : '#7C3AED', strokeWidth: 2 }}
                      activeDot={{ r: 6, fill: '#E8FF47' }}
                      name="Score"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
};

export default StudentWeakAreasPage;
