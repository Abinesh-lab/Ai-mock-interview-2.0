import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import api from '../../api/axios';
import Sidebar from '../../components/common/Sidebar';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { FileText, Video } from 'lucide-react';

const AdminSessionsPage = () => {
  const [textSessions, setTextSessions] = useState([]);
  const [videoSessions, setVideoSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('text');

  useEffect(() => {
    const fetchSessions = async () => {
      try {
        const res = await api.get('/admin/sessions');
        if (res.data?.success) {
          setTextSessions(res.data.data.textSessions || []);
          setVideoSessions(res.data.data.videoSessions || []);
        }
      } catch (err) {
        console.warn('Failed to load sessions:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchSessions();
  }, []);

  return (
    <div className="flex min-h-screen bg-pageBg text-textMain selection:bg-brand selection:text-textMain">
      <Sidebar />

      <main className="flex-1 p-6 sm:p-8 space-y-6 overflow-y-auto relative">
        <div className="absolute top-0 right-10 w-96 h-96 bg-lavender-soft blur-[120px] pointer-events-none rounded-full" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-textMain tracking-tight">
              Platform <span className="text-gradient-brand">Interview Audit</span>
            </h1>
            <p className="text-xs sm:text-sm text-textMuted mt-1">
              Live inspection of candidate evaluations, delivery metrics, and company shortlists.
            </p>
          </div>

          {/* Tab Switcher with Motion */}
          <div className="flex rounded-xl bg-sectionBg p-1 border border-cardBorder self-start sm:self-auto">
            <button
              onClick={() => setActiveTab('text')}
              className={`relative px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 z-10 ${
                activeTab === 'text' ? 'text-[#0E0F12]' : 'text-textMuted hover:text-textMain'
              }`}
            >
              <FileText className="w-3.5 h-3.5 relative z-10" />
              <span className="relative z-10">Text Drills ({textSessions.length})</span>
              {activeTab === 'text' && (
                <motion.div
                  layoutId="adminSessionsTabPill"
                  className="absolute inset-0 bg-brand text-charcoal rounded-lg shadow-[0_0_12px_rgba(232,255,71,0.4)]"
                  transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                />
              )}
            </button>
            <button
              onClick={() => setActiveTab('video')}
              className={`relative px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 z-10 ${
                activeTab === 'video' ? 'text-[#0E0F12]' : 'text-textMuted hover:text-textMain'
              }`}
            >
              <Video className="w-3.5 h-3.5 relative z-10" />
              <span className="relative z-10">Video Rooms ({videoSessions.length})</span>
              {activeTab === 'video' && (
                <motion.div
                  layoutId="adminSessionsTabPill"
                  className="absolute inset-0 bg-brand text-charcoal rounded-lg shadow-[0_0_12px_rgba(232,255,71,0.4)]"
                  transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                />
              )}
            </button>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner text="Loading interview sessions..." />
        ) : activeTab === 'text' ? (
          <Card className="p-0 overflow-hidden relative z-10">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-sectionBg border-b border-cardBorder text-textMuted uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Candidate</th>
                    <th className="py-3 px-4 font-semibold">Template / Role</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                    <th className="py-3 px-4 font-semibold">Score</th>
                    <th className="py-3 px-4 font-semibold">Shortlist</th>
                    <th className="py-3 px-4 font-semibold">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cardBorder">
                  {textSessions.map((s) => (
                    <tr key={s._id} className="hover:bg-sectionBg/70 transition-colors">
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-textMain">{s.studentId?.name || 'Anonymous'}</p>
                        <p className="text-[11px] text-textMuted">{s.studentId?.email}</p>
                      </td>
                      <td className="py-3.5 px-4 text-textMuted">
                        {s.templateId?.title || 'Custom Practice Round'}
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge variant={s.status === 'completed' ? 'active' : 'pending'}>
                          {s.status}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 font-bold text-textMain">
                        {s.overallScore > 0 ? (
                          <span className="text-lavender-deep font-extrabold">{s.overallScore}/10</span>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge
                          variant={
                            s.shortlistStatus === 'shortlisted'
                              ? 'success'
                              : s.shortlistStatus === 'rejected'
                              ? 'danger'
                              : 'default'
                          }
                        >
                          {s.shortlistStatus}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 text-textMuted">
                        {new Date(s.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        ) : (
          <Card className="p-0 overflow-hidden relative z-10">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-sectionBg border-b border-cardBorder text-textMuted uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Candidate</th>
                    <th className="py-3 px-4 font-semibold">Domain</th>
                    <th className="py-3 px-4 font-semibold">Content Score</th>
                    <th className="py-3 px-4 font-semibold">Delivery Score</th>
                    <th className="py-3 px-4 font-semibold">Turns</th>
                    <th className="py-3 px-4 font-semibold">Consent & Shared</th>
                    <th className="py-3 px-4 font-semibold">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cardBorder">
                  {videoSessions.map((v) => (
                    <tr key={v._id} className="hover:bg-sectionBg/70 transition-colors">
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-textMain">{v.studentId?.name || 'Anonymous'}</p>
                        <p className="text-[11px] text-textMuted">{v.studentId?.email}</p>
                      </td>
                      <td className="py-3.5 px-4 text-textMuted font-medium">{v.domain}</td>
                      <td className="py-3.5 px-4 font-bold text-lavender-deep">
                        {v.overallScore > 0 ? `${v.overallScore}/10` : '—'}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-emerald-700 dark:text-emerald-400">
                        {v.deliveryScore > 0 ? `${v.deliveryScore}/10` : '—'}
                      </td>
                      <td className="py-3.5 px-4 text-textMuted">{v.turns?.length || 0}</td>
                      <td className="py-3.5 px-4 space-x-1.5">
                        <Badge variant={v.recordingConsent ? 'default' : 'warning'}>
                          {v.recordingConsent ? 'Consent Given' : 'No Consent'}
                        </Badge>
                        <Badge variant={v.sharedWithCompany ? 'success' : 'default'}>
                          {v.sharedWithCompany ? 'Shared' : 'Private'}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 text-textMuted">
                        {new Date(v.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </main>
    </div>
  );
};

export default AdminSessionsPage;
