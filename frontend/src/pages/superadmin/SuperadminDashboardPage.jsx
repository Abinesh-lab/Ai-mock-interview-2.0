import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  UserCheck,
  GraduationCap,
  FileText,
  Settings,
  Plus,
  Search,
  LogOut,
  Sparkles,
  Trash2,
  Ban,
  CheckCircle2,
  X,
  ShieldCheck,
} from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import ThemeToggle from '../../components/common/ThemeToggle';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'companies', label: 'Companies', icon: Building2 },
  { id: 'admins_teachers', label: 'Admins & Teachers', icon: UserCheck },
  { id: 'students', label: 'Students', icon: GraduationCap },
  { id: 'logs', label: 'Interview Logs', icon: FileText },
  { id: 'settings', label: 'System Settings', icon: Settings },
];

const SuperadminDashboardPage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview');
  const [kpis, setKpis] = useState({
    totalCompanies: 0,
    activeAdmins: 0,
    teachersAndStudents: 0,
    teachersCount: 0,
    studentsCount: 0,
    totalInterviews: 0,
    completedInterviews: 0,
    liveInterviews: 0,
  });
  const [companies, setCompanies] = useState([]);
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [settings, setSettings] = useState({
    platformName: 'MockPrep AI',
    allowStudentSignup: true,
    allowTeacherSignup: true,
    otpExpiryMinutes: 5,
    maintenanceMode: false,
    defaultAiProvider: 'ollama',
  });
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState('');

  // Add Company & Assign Admin Modal
  const [showAddCompany, setShowAddCompany] = useState(false);
  const [companyForm, setCompanyForm] = useState({
    companyName: '',
    domain: 'Technology',
    plan: 'Enterprise',
    adminName: '',
    adminEmail: '',
    adminRole: 'company',
  });

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const fetchOverview = useCallback(async () => {
    const res = await api.get('/superadmin/overview');
    if (res.data?.success) setKpis(res.data.data.kpis);
  }, []);

  const fetchCompanies = useCallback(async () => {
    const res = await api.get(`/superadmin/companies?q=${encodeURIComponent(search)}`);
    if (res.data?.success) setCompanies(res.data.data);
  }, [search]);

  const fetchUsers = useCallback(
    async (roleFilter) => {
      const res = await api.get(
        `/superadmin/users?role=${encodeURIComponent(roleFilter)}&q=${encodeURIComponent(search)}`
      );
      if (res.data?.success) setUsers(res.data.data);
    },
    [search]
  );

  const fetchLogs = useCallback(async () => {
    const res = await api.get('/superadmin/logs');
    if (res.data?.success) setLogs(res.data.data);
  }, []);

  const fetchSettings = useCallback(async () => {
    const res = await api.get('/superadmin/settings');
    if (res.data?.success) setSettings(res.data.data);
  }, []);

  useEffect(() => {
    setLoading(true);
    Promise.all([fetchOverview(), fetchCompanies()])
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [fetchOverview, fetchCompanies]);

  useEffect(() => {
    if (activeTab === 'companies') fetchCompanies();
    if (activeTab === 'admins_teachers') fetchUsers('admins_teachers');
    if (activeTab === 'students') fetchUsers('student');
    if (activeTab === 'logs') fetchLogs();
    if (activeTab === 'settings') fetchSettings();
  }, [activeTab, fetchCompanies, fetchUsers, fetchLogs, fetchSettings]);

  const handleCreateCompany = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/superadmin/companies', companyForm);
      if (res.data?.success) {
        notify('Company and assigned admin created.');
        setShowAddCompany(false);
        setCompanyForm({
          companyName: '',
          domain: 'Technology',
          plan: 'Enterprise',
          adminName: '',
          adminEmail: '',
          adminRole: 'company',
        });
        fetchOverview();
        fetchCompanies();
      }
    } catch (err) {
      notify(err.response?.data?.message || 'Failed to create company.');
    }
  };

  const handleCompanyStatus = async (id, status) => {
    await api.patch(`/superadmin/companies/${id}/status`, { status });
    notify(`Company status updated to ${status}.`);
    fetchCompanies();
    fetchOverview();
  };

  const handleDeleteCompany = async (id) => {
    await api.delete(`/superadmin/companies/${id}`);
    notify('Company removed.');
    fetchCompanies();
    fetchOverview();
  };

  const handleUserStatus = async (id, status) => {
    await api.patch(`/superadmin/users/${id}/status`, { status });
    notify(`User status updated to ${status}.`);
    fetchUsers(activeTab === 'students' ? 'student' : 'admins_teachers');
    fetchOverview();
  };

  const handleDeleteUser = async (id) => {
    await api.delete(`/superadmin/users/${id}`);
    notify('User deleted.');
    fetchUsers(activeTab === 'students' ? 'student' : 'admins_teachers');
    fetchOverview();
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    const res = await api.put('/superadmin/settings', settings);
    if (res.data?.success) {
      notify('Global system settings saved.');
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-pageBg text-textMain">
      {/* Charcoal Black Left Sidebar */}
      <aside className="w-64 shrink-0 sticky top-0 h-screen bg-[#111215] text-white border-r border-[#272A30] flex flex-col justify-between p-5 overflow-hidden">
        <div className="flex flex-col flex-1 min-h-0">
          <div className="flex items-center gap-2.5 px-2 mb-8">
            <div className="w-9 h-9 rounded-xl bg-[#E8FF47] text-[#111215] flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <p className="text-base font-bold tracking-tight text-white">MockPrep AI</p>
              <p className="text-[11px] font-semibold text-[#B58CFF] uppercase tracking-wider">
                Superadmin
              </p>
            </div>
          </div>

          <nav className="flex-1 overflow-y-auto space-y-1.5 pr-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    active
                      ? 'bg-[#E8FF47] text-[#111215]'
                      : 'text-[#A1A5B0] hover:text-white hover:bg-[#1A1C20]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 border-t border-[#272A30]">
          <div className="px-2 mb-3">
            <p className="text-xs font-semibold text-white truncate">{user?.name || 'Superadmin'}</p>
            <p className="text-[11px] text-[#7B808C] truncate">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-[#EF4444] hover:bg-[#EF4444]/10 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main Full-Screen Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="h-16 px-6 lg:px-10 border-b border-borderCol bg-cardBg flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-[#9E72FF]" />
            <h1 className="text-lg font-bold tracking-tight">
              {NAV_ITEMS.find((n) => n.id === activeTab)?.label}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowAddCompany(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-[#E8FF47] text-[#111215] hover:bg-[#D9F938] transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Company & Admin
            </button>
            <ThemeToggle />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 space-y-5 overflow-y-auto">
          {toast && (
            <div className="p-3.5 rounded-xl bg-[#B58CFF]/15 border border-[#B58CFF]/40 text-sm font-medium flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#9E72FF]" />
              <span>{toast}</span>
            </div>
          )}

          {/* Platform KPI Row */}
          <section className="grid grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-cardBg border border-borderCol">
              <p className="text-[11px] font-semibold text-textMuted uppercase tracking-wider">
                Total Companies
              </p>
              <p className="mt-1 text-2xl font-extrabold text-textMain">{kpis.totalCompanies}</p>
              <p className="mt-0.5 text-[11px] text-[#9E72FF] font-medium">Organizations onboarded</p>
            </div>
            <div className="p-4 rounded-2xl bg-cardBg border border-borderCol">
              <p className="text-[11px] font-semibold text-textMuted uppercase tracking-wider">
                Active Admins
              </p>
              <p className="mt-1 text-2xl font-extrabold text-textMain">{kpis.activeAdmins}</p>
              <p className="mt-0.5 text-[11px] text-[#9E72FF] font-medium">Company & platform admins</p>
            </div>
            <div className="p-4 rounded-2xl bg-cardBg border border-borderCol">
              <p className="text-[11px] font-semibold text-textMuted uppercase tracking-wider">
                Teachers & Students
              </p>
              <p className="mt-1 text-2xl font-extrabold text-textMain">
                {kpis.teachersAndStudents}
              </p>
              <p className="mt-0.5 text-[11px] text-textMuted">
                {kpis.teachersCount} teachers • {kpis.studentsCount} students
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-cardBg border border-borderCol">
              <p className="text-[11px] font-semibold text-textMuted uppercase tracking-wider">
                AI Interviews
              </p>
              <p className="mt-1 text-2xl font-extrabold text-textMain">{kpis.totalInterviews}</p>
              <p className="mt-0.5 text-[11px] text-[#16A34A] font-medium">
                {kpis.completedInterviews} completed • {kpis.liveInterviews} live
              </p>
            </div>
          </section>

          {/* Search Bar for Tables */}
          {['companies', 'admins_teachers', 'students'].includes(activeTab) && (
            <div className="relative max-w-md">
              <Search className="w-4 h-4 text-textMuted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, email, or domain..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-cardBg border border-borderCol text-sm focus:outline-none focus:border-[#B58CFF]"
              />
            </div>
          )}

          {/* Overview & Companies Table */}
          {(activeTab === 'overview' || activeTab === 'companies') && (
            <section className="rounded-2xl bg-cardBg border border-borderCol overflow-hidden">
              <div className="px-6 py-4 border-b border-borderCol flex items-center justify-between">
                <h2 className="text-base font-bold">Companies & Assigned Admins</h2>
                <span className="text-xs text-textMuted">{companies.length} total</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-sectionBg text-textMuted text-xs uppercase">
                    <tr>
                      <th className="px-6 py-3">Company</th>
                      <th className="px-6 py-3">Domain</th>
                      <th className="px-6 py-3">Assigned Admin</th>
                      <th className="px-6 py-3">Status</th>
                      <th className="px-6 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-borderCol">
                    {companies.map((c) => (
                      <tr key={c._id} className="hover:bg-sectionBg/60">
                        <td className="px-6 py-4 font-semibold">{c.companyName}</td>
                        <td className="px-6 py-4 text-textMuted">{c.industry || 'Technology'}</td>
                        <td className="px-6 py-4">
                          <p className="font-medium">{c.userId?.name || '—'}</p>
                          <p className="text-xs text-textMuted">{c.userId?.email}</p>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                              c.userId?.status === 'active'
                                ? 'bg-[#E8FF47]/25 text-textMain border border-[#E8FF47]'
                                : 'bg-[#EF4444]/15 text-[#EF4444]'
                            }`}
                          >
                            {c.userId?.status || 'active'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right space-x-2">
                          {c.userId?.status === 'active' ? (
                            <button
                              type="button"
                              onClick={() => handleCompanyStatus(c._id, 'blocked')}
                              className="p-1.5 rounded-lg border border-borderCol hover:border-[#EF4444] text-textMuted hover:text-[#EF4444]"
                              title="Suspend"
                            >
                              <Ban className="w-4 h-4" />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleCompanyStatus(c._id, 'active')}
                              className="p-1.5 rounded-lg border border-borderCol hover:border-[#B58CFF] text-textMuted hover:text-[#9E72FF]"
                              title="Activate"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDeleteCompany(c._id)}
                            className="p-1.5 rounded-lg border border-borderCol hover:border-[#EF4444] text-textMuted hover:text-[#EF4444]"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {!loading && companies.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-6 py-8 text-center text-textMuted">
                          No companies found. Click &ldquo;Add Company &amp; Admin&rdquo; to create one.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Admins & Teachers / Students Table */}
          {(activeTab === 'admins_teachers' || activeTab === 'students') && (
            <section className="rounded-2xl bg-cardBg border border-borderCol overflow-hidden">
              <div className="px-6 py-4 border-b border-borderCol flex items-center justify-between">
                <h2 className="text-base font-bold">
                  {activeTab === 'students' ? 'Students' : 'Admins & Teachers'}
                </h2>
                <span className="text-xs text-textMuted">{users.length} users</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-sectionBg text-textMuted text-xs uppercase">
                    <tr>
                      <th className="px-6 py-3">Name</th>
                      <th className="px-6 py-3">Email</th>
                      <th className="px-6 py-3">Role</th>
                      <th className="px-6 py-3">Status</th>
                      <th className="px-6 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-borderCol">
                    {users.map((u) => (
                      <tr key={u._id} className="hover:bg-sectionBg/60">
                        <td className="px-6 py-4 font-semibold">{u.name}</td>
                        <td className="px-6 py-4 text-textMuted">{u.email}</td>
                        <td className="px-6 py-4">
                          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#B58CFF]/15 text-[#9E72FF]">
                            {u.role}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                              u.status === 'active'
                                ? 'bg-[#E8FF47]/25 text-textMain'
                                : 'bg-[#EF4444]/15 text-[#EF4444]'
                            }`}
                          >
                            {u.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right space-x-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleUserStatus(u._id, u.status === 'active' ? 'blocked' : 'active')
                            }
                            className="p-1.5 rounded-lg border border-borderCol hover:border-[#B58CFF] text-textMuted hover:text-textMain"
                            title={u.status === 'active' ? 'Suspend' : 'Activate'}
                          >
                            {u.status === 'active' ? (
                              <Ban className="w-4 h-4" />
                            ) : (
                              <CheckCircle2 className="w-4 h-4" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteUser(u._id)}
                            className="p-1.5 rounded-lg border border-borderCol hover:border-[#EF4444] text-textMuted hover:text-[#EF4444]"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Interview Logs */}
          {activeTab === 'logs' && (
            <section className="rounded-2xl bg-cardBg border border-borderCol overflow-hidden">
              <div className="px-6 py-4 border-b border-borderCol">
                <h2 className="text-base font-bold">Platform-Wide Interview Logs</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-sectionBg text-textMuted text-xs uppercase">
                    <tr>
                      <th className="px-6 py-3">Mode</th>
                      <th className="px-6 py-3">Student</th>
                      <th className="px-6 py-3">Company / Domain</th>
                      <th className="px-6 py-3">Score</th>
                      <th className="px-6 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-borderCol">
                    {logs.map((log) => (
                      <tr key={log._id} className="hover:bg-sectionBg/60">
                        <td className="px-6 py-4 font-semibold">{log.mode}</td>
                        <td className="px-6 py-4">
                          <p className="font-medium">{log.studentName}</p>
                          <p className="text-xs text-textMuted">{log.studentEmail}</p>
                        </td>
                        <td className="px-6 py-4 text-textMuted">{log.context}</td>
                        <td className="px-6 py-4 font-bold">
                          {log.score !== null ? `${log.score}/10` : '—'}
                        </td>
                        <td className="px-6 py-4">{log.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* System Settings */}
          {activeTab === 'settings' && (
            <section className="max-w-2xl rounded-2xl bg-cardBg border border-borderCol p-6">
              <h2 className="text-base font-bold mb-4">Global System Settings</h2>
              <form onSubmit={handleSaveSettings} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-textMuted mb-1">
                    Platform Name
                  </label>
                  <input
                    type="text"
                    value={settings.platformName}
                    onChange={(e) => setSettings({ ...settings, platformName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-pageBg border border-borderCol text-sm"
                  />
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-textMuted mb-1">
                      OTP Expiry (minutes)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={30}
                      value={settings.otpExpiryMinutes}
                      onChange={(e) =>
                        setSettings({ ...settings, otpExpiryMinutes: Number(e.target.value) })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-pageBg border border-borderCol text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-textMuted mb-1">
                      Default AI Provider
                    </label>
                    <select
                      value={settings.defaultAiProvider}
                      onChange={(e) =>
                        setSettings({ ...settings, defaultAiProvider: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-pageBg border border-borderCol text-sm"
                    >
                      <option value="ollama">Ollama (Local)</option>
                      <option value="gemini">Google Gemini</option>
                      <option value="groq">Groq</option>
                    </select>
                  </div>
                </div>
                <div className="flex flex-wrap gap-6 pt-2">
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={settings.allowStudentSignup}
                      onChange={(e) =>
                        setSettings({ ...settings, allowStudentSignup: e.target.checked })
                      }
                    />
                    Allow Student OTP Sign-In
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={settings.allowTeacherSignup}
                      onChange={(e) =>
                        setSettings({ ...settings, allowTeacherSignup: e.target.checked })
                      }
                    />
                    Allow Teacher OTP Sign-In
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={settings.maintenanceMode}
                      onChange={(e) =>
                        setSettings({ ...settings, maintenanceMode: e.target.checked })
                      }
                    />
                    Maintenance Mode
                  </label>
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-sm font-bold bg-[#E8FF47] text-[#111215] hover:bg-[#D9F938] transition-colors"
                >
                  Save System Settings
                </button>
              </form>
            </section>
          )}
        </main>
      </div>

      {/* Add Company & Assign Admin Modal */}
      {showAddCompany && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-cardBg border border-borderCol p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">Add Company & Assign Admin</h3>
              <button
                type="button"
                onClick={() => setShowAddCompany(false)}
                className="p-1.5 rounded-lg text-textMuted hover:text-textMain"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateCompany} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-textMuted mb-1">
                    Company Name
                  </label>
                  <input
                    type="text"
                    required
                    value={companyForm.companyName}
                    onChange={(e) =>
                      setCompanyForm({ ...companyForm, companyName: e.target.value })
                    }
                    placeholder="Acme Corp"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-pageBg border border-borderCol text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-textMuted mb-1">
                    Domain / Industry
                  </label>
                  <input
                    type="text"
                    value={companyForm.domain}
                    onChange={(e) => setCompanyForm({ ...companyForm, domain: e.target.value })}
                    placeholder="Cloud & AI"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-pageBg border border-borderCol text-sm"
                  />
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-textMuted mb-1">
                    Plan Tier
                  </label>
                  <select
                    value={companyForm.plan}
                    onChange={(e) => setCompanyForm({ ...companyForm, plan: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-pageBg border border-borderCol text-sm"
                  >
                    <option value="Starter">Starter</option>
                    <option value="Growth">Growth</option>
                    <option value="Enterprise">Enterprise</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-textMuted mb-1">
                    Admin Role
                  </label>
                  <select
                    value={companyForm.adminRole}
                    onChange={(e) => setCompanyForm({ ...companyForm, adminRole: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-pageBg border border-borderCol text-sm"
                  >
                    <option value="company">Company Admin</option>
                    <option value="admin">Platform Admin</option>
                  </select>
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-textMuted mb-1">
                    Admin Name
                  </label>
                  <input
                    type="text"
                    required
                    value={companyForm.adminName}
                    onChange={(e) => setCompanyForm({ ...companyForm, adminName: e.target.value })}
                    placeholder="Jane Doe"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-pageBg border border-borderCol text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-textMuted mb-1">
                    Admin Email
                  </label>
                  <input
                    type="email"
                    required
                    value={companyForm.adminEmail}
                    onChange={(e) => setCompanyForm({ ...companyForm, adminEmail: e.target.value })}
                    placeholder="jane@acme.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-pageBg border border-borderCol text-sm"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddCompany(false)}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold border border-borderCol"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-sm font-bold bg-[#E8FF47] text-[#111215] hover:bg-[#D9F938]"
                >
                  Create & Assign
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SuperadminDashboardPage;
