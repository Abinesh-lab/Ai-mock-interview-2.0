import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import api from '../../api/axios';
import Sidebar from '../../components/common/Sidebar';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import AnimatedNumber from '../../components/common/AnimatedNumber';
import { Layers, Users, Award, Plus, ArrowRight, TrendingUp, Sparkles } from 'lucide-react';
import { fadeUp, staggerContainer } from '../../utils/motion';

const CompanyDashboardPage = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get('/company/dashboard');
        if (res.data?.success) {
          setData(res.data.data);
        }
      } catch (err) {
        console.warn('Failed to load company dashboard:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  return (
    <div className="flex min-h-screen bg-pageBg text-textMain selection:bg-brand selection:text-textMain">
      <Sidebar />

      <main className="flex-1 p-6 sm:p-8 space-y-8 overflow-y-auto relative">
        <div className="absolute top-0 right-10 w-96 h-96 bg-lavender-soft blur-[120px] pointer-events-none rounded-full" />

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-textMain tracking-tight">
              Company <span className="text-gradient-brand">Talent Command</span>
            </h1>
            <p className="text-xs sm:text-sm text-textMuted mt-1">
              Configure assessment rubrics, evaluate candidate attempts, and review top candidates.
            </p>
          </div>
          <Button
            variant="primary"
            icon={Plus}
            onClick={() => navigate('/company/templates?new=true')}
            className="self-start sm:self-auto"
          >
            + New template
          </Button>
        </div>

        {loading ? (
          <LoadingSpinner text="Loading organization dashboard..." />
        ) : (
          <div className="space-y-8 relative z-10">
            {/* Stat Cards with Animated Numbers */}
            <motion.div
              variants={staggerContainer(0.08)}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-1 sm:grid-cols-3 gap-6"
            >
              <motion.div variants={fadeUp}>
                <Card hover className="p-5 flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-bold text-textMuted uppercase tracking-wider">Active Templates</p>
                    <p className="text-2xl sm:text-3xl font-extrabold text-textMain mt-1">
                      <AnimatedNumber value={data?.totalTemplates || 0} />
                    </p>
                    <p className="text-[11px] text-textMuted mt-1">Custom & AI-generated</p>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-lavender-soft text-lavender-deep border border-lavender/45 flex items-center justify-center">
                    <Layers className="w-6 h-6" />
                  </div>
                </Card>
              </motion.div>

              <motion.div variants={fadeUp}>
                <Card hover className="p-5 flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-bold text-textMuted uppercase tracking-wider">Total Candidates</p>
                    <p className="text-2xl sm:text-3xl font-extrabold text-textMain mt-1">
                      <AnimatedNumber value={data?.totalCandidates || 0} />
                    </p>
                    <p className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-1 flex items-center gap-1">
                      <TrendingUp className="w-3 h-3" /> Practice attempts
                    </p>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/70 flex items-center justify-center">
                    <Users className="w-6 h-6" />
                  </div>
                </Card>
              </motion.div>

              <motion.div variants={fadeUp}>
                <Card hover className="p-5 flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-bold text-textMuted uppercase tracking-wider">Shortlisted</p>
                    <p className="text-2xl sm:text-3xl font-extrabold text-textMain mt-1">
                      <AnimatedNumber value={data?.shortlistedCount || 0} />
                    </p>
                    <p className="text-[11px] text-lavender-deep mt-1">High potential engineers</p>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-lavender-soft text-lavender-deep border border-lavender/45 flex items-center justify-center">
                    <Award className="w-6 h-6" />
                  </div>
                </Card>
              </motion.div>
            </motion.div>

            {/* Templates List */}
            <Card className="p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-cardBorder pb-3">
                <div>
                  <h3 className="font-bold text-base text-textMain">Published Interview Templates</h3>
                  <p className="text-xs text-textMuted">Assessments visible to candidates practicing for your organization.</p>
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => navigate('/company/templates')}
                >
                  Manage all templates
                </Button>
              </div>

              {!data?.templates || data.templates.length === 0 ? (
                <div className="text-center py-10 space-y-3">
                  <Layers className="w-10 h-10 text-textMuted mx-auto opacity-70" />
                  <p className="text-sm font-semibold text-textMain">No templates published yet</p>
                  <p className="text-xs text-textMuted max-w-sm mx-auto">
                    Create your first interview template with custom questions or let our AI generate questions tailored to your tech stack.
                  </p>
                  <Button
                    size="sm"
                    variant="primary"
                    icon={Plus}
                    onClick={() => navigate('/company/templates?new=true')}
                  >
                    Create First Template
                  </Button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-cardBorder text-textMuted uppercase tracking-wider text-[11px]">
                        <th className="py-3 px-4 font-semibold">Assessment Title</th>
                        <th className="py-3 px-4 font-semibold">Target Role</th>
                        <th className="py-3 px-4 font-semibold">Difficulty</th>
                        <th className="py-3 px-4 font-semibold">Status</th>
                        <th className="py-3 px-4 font-semibold">Attempts</th>
                        <th className="py-3 px-4 font-semibold">Avg Score</th>
                        <th className="py-3 px-4 font-semibold text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-cardBorder">
                      {data.templates.map((tpl) => (
                        <tr key={tpl._id} className="hover:bg-sectionBg/70 transition-colors">
                          <td className="py-3.5 px-4 font-bold text-textMain">{tpl.title}</td>
                          <td className="py-3.5 px-4 text-textMuted">{tpl.role}</td>
                          <td className="py-3.5 px-4">
                            <Badge variant={tpl.difficulty}>{tpl.difficulty}</Badge>
                          </td>
                          <td className="py-3.5 px-4">
                            <Badge variant={tpl.isActive ? 'active' : 'blocked'}>
                              {tpl.isActive ? 'Active' : 'Paused'}
                            </Badge>
                          </td>
                          <td className="py-3.5 px-4 font-semibold text-textMain">{tpl.attempts}</td>
                          <td className="py-3.5 px-4 font-bold text-lavender-deep">
                            {tpl.avgScore > 0 ? `${tpl.avgScore}/10` : '—'}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <button
                              onClick={() => navigate(`/company/results?templateId=${tpl._id}`)}
                              className="text-xs font-semibold text-lavender-deep hover:text-textMain inline-flex items-center gap-1 transition-colors"
                            >
                              View results <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>

            {/* Top-Candidates Leaderboard */}
            <Card className="p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-cardBorder pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/70 flex items-center justify-center">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-textMain">Top-Candidates Leaderboard</h3>
                    <p className="text-xs text-textMuted">Highest scoring students across all your interview assessments.</p>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => navigate('/company/results')}
                >
                  View full candidates pool
                </Button>
              </div>

              {!data?.leaderboard || data.leaderboard.length === 0 ? (
                <div className="text-center py-8 text-xs text-textMuted">
                  No candidate evaluations recorded yet. As students take your interview templates, top performers will appear here.
                </div>
              ) : (
                <div className="divide-y divide-cardBorder">
                  {data.leaderboard.map((cand, idx) => (
                    <div
                      key={cand.sessionId}
                      onClick={() => navigate(`/company/results/${cand.sessionId}`)}
                      className="py-3.5 px-3 hover:bg-sectionBg/70 rounded-xl transition-colors flex items-center justify-between cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <span className={`w-6 h-6 rounded-md flex items-center justify-center font-bold text-xs ${
                          idx === 0
                            ? 'bg-amber-50 dark:bg-amber-950/400/20 text-amber-300 border border-amber-500/40'
                            : idx === 1
                            ? 'bg-slate-700/50 text-textMuted border border-slate-600'
                            : 'bg-lavender-soft text-lavender-deep border border-lavender/35'
                        }`}>
                          {idx + 1}
                        </span>
                        <div>
                          <p className="text-xs font-bold text-textMain">{cand.studentName}</p>
                          <p className="text-[11px] text-textMuted">{cand.role} • {cand.templateTitle}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="text-sm font-extrabold text-lavender-deep">{cand.score}/10</p>
                          <Badge
                            variant={
                              cand.shortlistStatus === 'shortlisted'
                                ? 'success'
                                : cand.shortlistStatus === 'rejected'
                                ? 'danger'
                                : 'default'
                            }
                            size="sm"
                          >
                            {cand.shortlistStatus}
                          </Badge>
                        </div>
                        <ArrowRight className="w-4 h-4 text-textMuted" />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        )}
      </main>
    </div>
  );
};

export default CompanyDashboardPage;
