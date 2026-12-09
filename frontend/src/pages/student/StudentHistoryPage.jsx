import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import api from '../../api/axios';
import Sidebar from '../../components/common/Sidebar';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { FileText, Video } from 'lucide-react';

const StudentHistoryPage = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('text');
  const [textSessions, setTextSessions] = useState([]);
  const [videoSessions, setVideoSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const [textRes, videoRes] = await Promise.all([
          api.get('/student/sessions'),
          api.get('/student/video-sessions'),
        ]);

        if (textRes.data?.success) setTextSessions(textRes.data.data);
        if (videoRes.data?.success) setVideoSessions(videoRes.data.data);
      } catch (err) {
        console.warn('Failed to load history:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  return (
    <div className="flex min-h-screen bg-pageBg text-textMain selection:bg-brand selection:text-textMain">
      <Sidebar />

      <main className="flex-1 p-6 sm:p-8 space-y-6 overflow-y-auto max-w-5xl relative">
        <div className="absolute top-0 right-10 w-96 h-96 bg-lavender-soft blur-[120px] pointer-events-none rounded-full" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-textMain tracking-tight">
              Interview <span className="text-gradient-brand">History & Session Archives</span>
            </h1>
            <p className="text-xs sm:text-sm text-textMuted mt-1">
              Review past evaluations, debrief notes, and speech pacing improvements over time.
            </p>
          </div>

          {/* Tab Selector with Motion */}
          <div className="flex rounded-xl bg-sectionBg p-1 border border-cardBorder self-start sm:self-auto">
            <button
              onClick={() => setActiveTab('text')}
              className={`relative px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 z-10 ${
                activeTab === 'text' ? 'text-[#0E0F12]' : 'text-textMuted hover:text-textMain'
              }`}
            >
              <FileText className="w-3.5 h-3.5 relative z-10" />
              <span className="relative z-10">Text Mock Rounds ({textSessions.length})</span>
              {activeTab === 'text' && (
                <motion.div
                  layoutId="studentHistoryTabPill"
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
              <span className="relative z-10">AI Video Rooms ({videoSessions.length})</span>
              {activeTab === 'video' && (
                <motion.div
                  layoutId="studentHistoryTabPill"
                  className="absolute inset-0 bg-brand text-charcoal rounded-lg shadow-[0_0_12px_rgba(232,255,71,0.4)]"
                  transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                />
              )}
            </button>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner text="Loading your session archives..." />
        ) : activeTab === 'text' ? (
          <Card className="p-0 overflow-hidden relative z-10">
            {textSessions.length === 0 ? (
              <div className="text-center py-12 text-xs text-textMuted space-y-3">
                <FileText className="w-8 h-8 mx-auto text-textMuted opacity-60" />
                <p>No text interview sessions found yet.</p>
                <Button variant="primary" size="sm" onClick={() => navigate('/student/browse')}>
                  Take First Text Interview
                </Button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-sectionBg border-b border-cardBorder text-textMuted uppercase tracking-wider text-[11px]">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Track & Role</th>
                      <th className="py-3 px-4 font-semibold">Company Context</th>
                      <th className="py-3 px-4 font-semibold">Status</th>
                      <th className="py-3 px-4 font-semibold">Score</th>
                      <th className="py-3 px-4 font-semibold">Date Completed</th>
                      <th className="py-3 px-4 font-semibold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-cardBorder">
                    {textSessions.map((s) => (
                      <tr key={s._id} className="hover:bg-sectionBg/70 transition-colors">
                        <td className="py-3.5 px-4 font-bold text-textMain">
                          {s.templateId?.title || 'Technical Drill Round'}
                        </td>
                        <td className="py-3.5 px-4 text-textMuted">
                          {s.companyId?.name || 'General Tech Assessment'}
                        </td>
                        <td className="py-3.5 px-4">
                          <Badge variant={s.status === 'completed' ? 'active' : 'pending'}>
                            {s.status}
                          </Badge>
                        </td>
                        <td className="py-3.5 px-4 font-black text-lavender-deep text-sm">
                          {s.overallScore > 0 ? `${s.overallScore}/10` : '—'}
                        </td>
                        <td className="py-3.5 px-4 text-textMuted">
                          {new Date(s.completedAt || s.createdAt).toLocaleDateString()}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() =>
                              s.status === 'completed'
                                ? navigate(`/student/interview/${s._id}/result`)
                                : navigate(`/student/interview/${s._id}`)
                            }
                          >
                            {s.status === 'completed' ? 'View Debrief' : 'Resume'}
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        ) : (
          <Card className="p-0 overflow-hidden relative z-10">
            {videoSessions.length === 0 ? (
              <div className="text-center py-12 text-xs text-textMuted space-y-3">
                <Video className="w-8 h-8 mx-auto text-textMuted opacity-60" />
                <p>No video interview sessions recorded yet.</p>
                <Button variant="primary" size="sm" onClick={() => navigate('/student/video-setup')}>
                  Try Your First AI Video Mock
                </Button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-sectionBg border-b border-cardBorder text-textMuted uppercase tracking-wider text-[11px]">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Domain</th>
                      <th className="py-3 px-4 font-semibold">Content Score</th>
                      <th className="py-3 px-4 font-semibold">Delivery Score</th>
                      <th className="py-3 px-4 font-semibold">Turns</th>
                      <th className="py-3 px-4 font-semibold">Sharing</th>
                      <th className="py-3 px-4 font-semibold">Date</th>
                      <th className="py-3 px-4 font-semibold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-cardBorder">
                    {videoSessions.map((v) => (
                      <tr key={v._id} className="hover:bg-sectionBg/70 transition-colors">
                        <td className="py-3.5 px-4 font-bold text-textMain">{v.domain}</td>
                        <td className="py-3.5 px-4 font-black text-lavender-deep text-sm">
                          {v.overallScore > 0 ? `${v.overallScore}/10` : '—'}
                        </td>
                        <td className="py-3.5 px-4 font-black text-emerald-700 dark:text-emerald-400 text-sm">
                          {v.deliveryScore > 0 ? `${v.deliveryScore}/10` : '—'}
                        </td>
                        <td className="py-3.5 px-4 text-textMuted">{v.turns?.length || 0}</td>
                        <td className="py-3.5 px-4">
                          <Badge variant={v.sharedWithCompany ? 'success' : 'default'}>
                            {v.sharedWithCompany ? 'Shared' : 'Private'}
                          </Badge>
                        </td>
                        <td className="py-3.5 px-4 text-textMuted">
                          {new Date(v.createdAt).toLocaleDateString()}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => navigate(`/student/video-report/${v._id}`)}
                          >
                            View Report
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        )}
      </main>
    </div>
  );
};

export default StudentHistoryPage;
