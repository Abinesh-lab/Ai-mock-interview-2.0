import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import Sidebar from '../../components/common/Sidebar';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { Users, Search, CheckCircle2, Filter } from 'lucide-react';

const AdminUsersPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [actionLoading, setActionLoading] = useState(null);
  const [notice, setNotice] = useState('');

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/users', {
        params: {
          role: roleFilter !== 'all' ? roleFilter : undefined,
          status: statusFilter !== 'all' ? statusFilter : undefined,
          q: search ? search.trim() : undefined,
        },
      });
      if (res.data?.success) {
        setUsers(res.data.data);
      }
    } catch (err) {
      console.warn('Failed to load users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [roleFilter, statusFilter]);

  const handleStatusChange = async (userId, newStatus) => {
    setActionLoading(userId);
    setNotice('');
    try {
      const res = await api.patch(`/admin/users/${userId}/status`, { status: newStatus });
      if (res.data?.success) {
        setNotice(`User status updated to ${newStatus}.`);
        fetchUsers();
      }
    } catch (err) {
      setNotice(err.response?.data?.message || 'Failed to update user status.');
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="flex min-h-screen bg-pageBg text-textMain selection:bg-brand selection:text-textMain">
      <Sidebar />

      <main className="flex-1 p-6 sm:p-8 space-y-6 overflow-y-auto relative">
        <div className="absolute top-0 right-10 w-96 h-96 bg-lavender-soft blur-[120px] pointer-events-none rounded-full" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-textMain tracking-tight">
              User <span className="text-gradient-brand">Account Management</span>
            </h1>
            <p className="text-xs sm:text-sm text-textMuted mt-1">
              Monitor candidate profiles, hiring company credentials, and administrator accounts.
            </p>
          </div>
          <Badge variant="lavender" size="lg" className="self-start sm:self-auto">
            {users.length} Registered Accounts
          </Badge>
        </div>

        {notice && (
          <div className="p-3.5 bg-lavender-soft border border-lavender/45 rounded-xl text-xs text-lavender-deep flex items-center gap-2 shadow-sm">
            <CheckCircle2 className="w-4 h-4 text-lavender-deep shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        {/* Filter bar */}
        <Card className="p-4 sm:p-5 space-y-4 relative z-10">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchUsers();
            }}
            className="flex gap-3"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-textMuted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by user name or email..."
                className="w-full pl-10 pr-4 py-2 text-xs bg-sectionBg border border-cardBorder rounded-xl text-textMain placeholder:text-textMuted/50 focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand transition-all shadow-inner"
              />
            </div>
            <Button type="submit" variant="primary" size="sm">
              Search
            </Button>
          </form>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-cardBorder/60 text-xs">
            {/* Role Filter */}
            <div className="flex items-center gap-2">
              <span className="font-semibold text-textMuted">Role:</span>
              {['all', 'student', 'company', 'admin'].map((r) => (
                <button
                  key={r}
                  onClick={() => setRoleFilter(r)}
                  className={`px-3 py-1 rounded-full text-xs font-bold capitalize transition-all ${
                    roleFilter === r
                      ? 'bg-brand text-[#0E0F12] shadow-[0_0_12px_rgba(232,255,71,0.4)]'
                      : 'bg-sectionBg text-textMuted hover:text-textMain border border-cardBorder/50'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-2">
              <span className="font-semibold text-textMuted">Status:</span>
              {['all', 'active', 'pending', 'blocked'].map((s) => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={`px-3 py-1 rounded-full text-xs font-bold capitalize transition-all ${
                    statusFilter === s
                      ? 'bg-brand text-[#0E0F12] shadow-[0_0_12px_rgba(232,255,71,0.4)]'
                      : 'bg-sectionBg text-textMuted hover:text-textMain border border-cardBorder/50'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </Card>

        {/* Users Table */}
        <Card className="p-0 overflow-hidden relative z-10">
          {loading ? (
            <LoadingSpinner text="Loading users..." />
          ) : users.length === 0 ? (
            <div className="text-center py-12 text-xs text-textMuted">No users found matching current filters.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-sectionBg border-b border-cardBorder text-textMuted uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="py-3 px-4 font-semibold">User</th>
                    <th className="py-3 px-4 font-semibold">Role</th>
                    <th className="py-3 px-4 font-semibold">Organization / University</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                    <th className="py-3 px-4 font-semibold">Registered</th>
                    <th className="py-3 px-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cardBorder">
                  {users.map((u) => (
                    <tr key={u._id} className="hover:bg-sectionBg/70 transition-colors">
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-textMain">{u.name}</p>
                        <p className="text-[11px] text-textMuted">{u.email}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge
                          variant={u.role === 'admin' ? 'lavender' : u.role === 'company' ? 'default' : 'easy'}
                        >
                          {u.role}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 text-textMuted">
                        {u.role === 'company'
                          ? u.companyProfile?.companyName || 'Corporate Recruiter'
                          : u.role === 'student'
                          ? u.studentProfile?.college || 'Student Applicant'
                          : 'Platform Administrator'}
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge variant={u.status}>{u.status}</Badge>
                      </td>
                      <td className="py-3.5 px-4 text-textMuted">
                        {new Date(u.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-2">
                        {u.status === 'pending' && (
                          <Button
                            size="sm"
                            variant="primary"
                            loading={actionLoading === u._id}
                            onClick={() => handleStatusChange(u._id, 'active')}
                          >
                            Approve
                          </Button>
                        )}
                        {u.status === 'active' && u.role !== 'admin' && (
                          <Button
                            size="sm"
                            variant="danger"
                            loading={actionLoading === u._id}
                            onClick={() => handleStatusChange(u._id, 'blocked')}
                          >
                            Block
                          </Button>
                        )}
                        {u.status === 'blocked' && (
                          <Button
                            size="sm"
                            variant="secondary"
                            loading={actionLoading === u._id}
                            onClick={() => handleStatusChange(u._id, 'active')}
                          >
                            Unblock
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </main>
    </div>
  );
};

export default AdminUsersPage;
