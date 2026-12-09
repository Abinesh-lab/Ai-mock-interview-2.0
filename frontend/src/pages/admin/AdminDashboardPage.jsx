import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import api from '../../api/axios';
import { useTheme } from '../../context/ThemeContext';
import Sidebar from '../../components/common/Sidebar';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import AnimatedNumber from '../../components/common/AnimatedNumber';
import {
  Users,
  Building2,
  FileCheck2,
  Award,
  CheckCircle2,
  TrendingUp,
  Sparkles,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { fadeUp, staggerContainer } from '../../utils/motion';

const AdminDashboardPage = () => {
  const { isDark } = useTheme();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [actionNotice, setActionNotice] = useState('');

  const fetchStats = async () => {
    try {
      const res = await api.get('/admin/stats');
      if (res.data?.success) {
        setData(res.data.data);
      }
    } catch (err) {
      console.warn('Failed to fetch admin stats:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleUpdateStatus = async (userId, newStatus) => {
    setActionLoading(userId);
    setActionNotice('');
    try {
      const res = await api.patch(`/admin/users/${userId}/status`, { status: newStatus });
      if (res.data?.success) {
        setActionNotice(`Company status updated to ${newStatus}.`);
        fetchStats();
      }
    } catch (err) {
      setActionNotice(err.response?.data?.message || 'Action failed.');
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="flex min-h-screen bg-pageBg text-textMain selection:bg-brand selection:text-textMain">
      <Sidebar />

      <main className="flex-1 p-6 sm:p-8 space-y-8 overflow-y-auto relative">
        {/* Ambient background glow */}
        <div className="absolute top-0 right-10 w-96 h-96 bg-lavender-soft blur-[120px] pointer-events-none rounded-full" />

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-textMain tracking-tight">
              Admin <span className="text-gradient-brand">Control Center</span>
            </h1>
            <p className="text-xs sm:text-sm text-textMuted mt-1">
              Platform-wide analytics, company verification pipeline, and interview throughput.
            </p>
          </div>
          <Badge variant="lavender" size="lg" className="self-start sm:self-auto">
            <Sparkles className="w-3.5 h-3.5 text-lavender-deep mr-1 inline" /> Enterprise Mode
          </Badge>
        </div>

        {actionNotice && (
          <div className="p-3.5 bg-lavender-soft border border-lavender/45 rounded-xl text-xs text-lavender-deep flex items-center gap-2 shadow-sm">
            <CheckCircle2 className="w-4 h-4 text-lavender-deep shrink-0" />
            <span>{actionNotice}</span>
          </div>
        )}

        {loading ? (
          <LoadingSpinner text="Aggregating platform metrics..." />
        ) : (
          <div className="space-y-8 relative z-10">
            {/* 4 Stat Cards with Animated Numbers */}
            <motion.div
              variants={staggerContainer(0.08)}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
            >
              <motion.div variants={fadeUp}>
                <Card hover className="p-5 flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-bold text-textMuted uppercase tracking-wider">Total Students</p>
                    <p className="text-2xl sm:text-3xl font-extrabold text-textMain mt-1">
                      <AnimatedNumber value={data?.totalStudents || 0} />
                    </p>
                    <p className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-1 flex items-center gap-1">
                      <TrendingUp className="w-3 h-3" /> +12% this month
                    </p>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-lavender-soft text-lavender-deep border border-lavender/45 flex items-center justify-center">
                    <Users className="w-6 h-6 text-lavender-deep" />
                  </div>
                </Card>
              </motion.div>

              <motion.div variants={fadeUp}>
                <Card hover className="p-5 flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-bold text-textMuted uppercase tracking-wider">Companies</p>
                    <p className="text-2xl sm:text-3xl font-extrabold text-textMain mt-1">
                      <AnimatedNumber value={data?.totalCompanies || 0} />
                    </p>
                    <p className="text-[11px] text-amber-700 dark:text-amber-400 mt-1">
                      {data?.pendingCompanies || 0} pending review
                    </p>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/70 flex items-center justify-center">
                    <Building2 className="w-6 h-6 text-amber-700 dark:text-amber-400" />
                  </div>
                </Card>
              </motion.div>

              <motion.div variants={fadeUp}>
                <Card hover className="p-5 flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-bold text-textMuted uppercase tracking-wider">Total Interviews</p>
                    <p className="text-2xl sm:text-3xl font-extrabold text-textMain mt-1">
                      <AnimatedNumber value={data?.totalSessions || 0} />
                    </p>
                    <p className="text-[11px] text-lavender-deep mt-1">Text & Video AI sessions</p>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-lavender-soft text-lavender-deep border border-lavender/45 flex items-center justify-center">
                    <FileCheck2 className="w-6 h-6 text-lavender-deep" />
                  </div>
                </Card>
              </motion.div>

              <motion.div variants={fadeUp}>
                <Card hover className="p-5 flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-bold text-textMuted uppercase tracking-wider">Platform Avg Score</p>
                    <p className="text-2xl sm:text-3xl font-extrabold text-textMain mt-1">
                      {data?.avgScore || 7.2} <span className="text-xs font-normal text-textMuted">/ 10</span>
                    </p>
                    <p className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-1">Across all evaluations</p>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/70 flex items-center justify-center">
                    <Award className="w-6 h-6 text-emerald-700 dark:text-emerald-400" />
                  </div>
                </Card>
              </motion.div>
            </motion.div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Sessions Per Month Bar Chart */}
              <Card className="lg:col-span-8 p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-cardBorder pb-3">
                  <div>
                    <h3 className="font-bold text-sm text-textMain">Monthly Interview Volume</h3>
                    <p className="text-xs text-textMuted">Practice sessions completed over the last 6 months</p>
                  </div>
                  <Badge variant="lavender">Live Activity</Badge>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data?.sessionsPerMonth || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#2A2E39' : '#E5E3EE'} vertical={false} />
                      <XAxis dataKey="month" tick={{ fontSize: 11, fill: isDark ? '#9CA3AF' : '#525560' }} axisLine={{ stroke: isDark ? '#2A2E39' : '#E5E3EE' }} />
                      <YAxis tick={{ fontSize: 11, fill: isDark ? '#9CA3AF' : '#525560' }} axisLine={{ stroke: isDark ? '#2A2E39' : '#E5E3EE' }} />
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
                      <Bar dataKey="sessions" fill={isDark ? '#B58CFF' : '#9E72FF'} radius={[6, 6, 0, 0]} name="Interviews" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              {/* Sessions by Company */}
              <Card className="lg:col-span-4 p-6 space-y-4">
                <div className="border-b border-cardBorder pb-3">
                  <h3 className="font-bold text-sm text-textMain">Top Hiring Company Tests</h3>
                  <p className="text-xs text-textMuted">Candidate participation by target employer</p>
                </div>
                <div className="space-y-3">
                  {(data?.sessionsPerCompany || []).map((comp, idx) => (
                    <div key={idx} className="flex items-center justify-between text-xs p-2 rounded-lg bg-sectionBg/50 border border-cardBorder/50">
                      <span className="font-medium text-textMain flex items-center gap-2.5">
                        <span className="w-5 h-5 rounded-md bg-lavender-soft text-lavender-deep border border-lavender/45 flex items-center justify-center font-bold text-[10px]">
                          {idx + 1}
                        </span>
                        {comp.name}
                      </span>
                      <span className="font-bold text-lavender-deep">{comp.sessions} tests</span>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            {/* Pending Company Approvals Table */}
            <Card className="p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-cardBorder pb-3">
                <div>
                  <h3 className="font-bold text-base text-textMain">Pending Company Approvals</h3>
                  <p className="text-xs text-textMuted">
                    Organizations that registered and are awaiting administrator verification before they can post templates.
                  </p>
                </div>
                <Badge variant={data?.pendingCompanyList?.length > 0 ? 'warning' : 'default'}>
                  {data?.pendingCompanyList?.length || 0} Pending Review
                </Badge>
              </div>

              {!data?.pendingCompanyList || data.pendingCompanyList.length === 0 ? (
                <div className="text-center py-8 text-xs text-textMuted">
                  <CheckCircle2 className="w-8 h-8 text-emerald-700 dark:text-emerald-400 mx-auto mb-2 opacity-80" />
                  All company registrations are currently up-to-date! No pending approvals.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-cardBorder text-textMuted uppercase tracking-wider text-[11px]">
                        <th className="py-3 px-4 font-semibold">Company Name</th>
                        <th className="py-3 px-4 font-semibold">Recruiter Email</th>
                        <th className="py-3 px-4 font-semibold">Industry</th>
                        <th className="py-3 px-4 font-semibold">Status</th>
                        <th className="py-3 px-4 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-cardBorder">
                      {data.pendingCompanyList.map((company) => (
                        <tr key={company._id} className="hover:bg-sectionBg/70 transition-colors">
                          <td className="py-3.5 px-4 font-bold text-textMain">
                            {company.companyProfile?.companyName || company.name}
                          </td>
                          <td className="py-3.5 px-4 text-textMuted">{company.email}</td>
                          <td className="py-3.5 px-4 text-textMuted">
                            {company.companyProfile?.industry || 'Technology'}
                          </td>
                          <td className="py-3.5 px-4">
                            <Badge variant="pending">pending approval</Badge>
                          </td>
                          <td className="py-3.5 px-4 text-right space-x-2">
                            <Button
                              size="sm"
                              variant="primary"
                              loading={actionLoading === company._id}
                              onClick={() => handleUpdateStatus(company._id, 'active')}
                            >
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="danger"
                              loading={actionLoading === company._id}
                              onClick={() => handleUpdateStatus(company._id, 'blocked')}
                            >
                              Reject
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminDashboardPage;
