import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import Sidebar from '../../components/common/Sidebar';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Video,
  Shield,
  Sparkles,
  Lock,
} from 'lucide-react';

const CompanyCandidateDetailPage = () => {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [notice, setNotice] = useState('');

  const fetchCandidateDetail = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/company/results/${sessionId}`);
      if (res.data?.success) {
        setData(res.data.data);
      }
    } catch (err) {
      console.warn('Failed to fetch candidate details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCandidateDetail();
  }, [sessionId]);

  const handleUpdateShortlist = async (newStatus) => {
    setUpdating(true);
    setNotice('');
    try {
      const res = await api.patch(`/company/results/${sessionId}/shortlist`, {
        shortlistStatus: newStatus,
      });
      if (res.data?.success) {
        setNotice(`Candidate status updated to ${newStatus}.`);
        fetchCandidateDetail();
      }
    } catch (err) {
      setNotice('Failed to update shortlist status.');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-pageBg text-textMain selection:bg-brand selection:text-textMain">
        <Sidebar />
        <main className="flex-1 p-8">
          <LoadingSpinner fullScreen text="Loading candidate interview results..." />
        </main>
      </div>
    );
  }

  const session = data?.session;
  const student = session?.studentId;
  const profile = data?.studentProfile;
  const sharedVideos = data?.sharedVideos || [];

  return (
    <div className="flex min-h-screen bg-pageBg text-textMain selection:bg-brand selection:text-textMain">
      <Sidebar />

      <main className="flex-1 p-6 sm:p-8 space-y-6 overflow-y-auto relative">
        <div className="absolute top-0 right-10 w-96 h-96 bg-lavender-soft blur-[120px] pointer-events-none rounded-full" />

        {/* Back navigation */}
        <button
          onClick={() => navigate('/company/results')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-textMuted hover:text-textMain transition-colors relative z-10"
        >
          <ArrowLeft className="w-4 h-4" /> Back to candidate pool
        </button>

        {notice && (
          <div className="p-3.5 bg-lavender-soft border border-lavender/45 rounded-xl text-xs text-lavender-deep flex items-center gap-2 shadow-sm relative z-10">
            <CheckCircle2 className="w-4 h-4 text-lavender-deep shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        {/* Candidate Profile Top Card */}
        <Card className="p-6 relative z-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-brand to-lavender text-[#0E0F12] flex items-center justify-center font-bold text-lg shadow-[0_0_15px_rgba(232,255,71,0.35)] shrink-0">
                {student?.name?.charAt(0) || 'C'}
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-bold text-textMain">{student?.name}</h1>
                  <Badge
                    variant={
                      session?.shortlistStatus === 'shortlisted'
                        ? 'success'
                        : session?.shortlistStatus === 'rejected'
                        ? 'danger'
                        : 'default'
                    }
                  >
                    {session?.shortlistStatus}
                  </Badge>
                </div>
                <p className="text-xs text-lavender-deep">{student?.email}</p>
                <p className="text-xs text-textMuted">
                  {profile?.college ? `${profile.college} • ` : ''}
                  {profile?.degree ? `${profile.degree} ` : ''}
                  {profile?.graduationYear ? `(Class of ${profile.graduationYear})` : ''}
                </p>
              </div>
            </div>

            {/* Overall Score & Shortlist Action Buttons */}
            <div className="flex items-center gap-4 border-t sm:border-t-0 sm:border-l border-cardBorder pt-4 sm:pt-0 sm:pl-6">
              <div className="text-center">
                <p className="text-[11px] font-bold text-textMuted uppercase tracking-wider">Overall Score</p>
                <p className="text-3xl font-extrabold text-lavender-deep">{session?.overallScore}/10</p>
              </div>

              <div className="space-y-2">
                <Button
                  size="sm"
                  variant="primary"
                  loading={updating}
                  icon={CheckCircle2}
                  onClick={() => handleUpdateShortlist('shortlisted')}
                  className="w-full"
                >
                  Shortlist Candidate
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  loading={updating}
                  icon={XCircle}
                  onClick={() => handleUpdateShortlist('rejected')}
                  className="w-full"
                >
                  Reject
                </Button>
              </div>
            </div>
          </div>
        </Card>

        {/* Executive AI Overall Debrief */}
        {session?.overallFeedback?.summary && (
          <Card className="p-6 bg-gradient-to-r from-lavender/15 to-brand/10 border border-lavender/35 space-y-4 relative z-10 shadow-[0_0_24px_rgba(181,140,255,0.14)]">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-lavender-deep" />
              <h2 className="font-bold text-sm text-white">AI Comprehensive Debrief</h2>
            </div>
            <p className="text-xs text-textMain leading-relaxed">
              {session.overallFeedback.summary}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 text-xs">
              <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70 rounded-xl space-y-1.5 text-emerald-800">
                <p className="font-bold text-emerald-700 dark:text-emerald-400">Identified Strengths</p>
                <ul className="list-disc list-inside space-y-1 text-textMuted text-[11px]">
                  {session.overallFeedback.topStrengths?.map((st, i) => (
                    <li key={i}>{st}</li>
                  ))}
                </ul>
              </div>

              <div className="p-3.5 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 rounded-xl space-y-1.5 text-amber-800">
                <p className="font-bold text-amber-700 dark:text-amber-400">Areas to Probe Further</p>
                <ul className="list-disc list-inside space-y-1 text-textMuted text-[11px]">
                  {session.overallFeedback.topWeaknesses?.map((wk, i) => (
                    <li key={i}>{wk}</li>
                  ))}
                </ul>
              </div>
            </div>
          </Card>
        )}

        {/* Individual Questions & Answers Breakdown */}
        <div className="space-y-4 relative z-10">
          <h2 className="text-sm font-bold text-textMain uppercase tracking-wider">
            Detailed Question-by-Question Answers ({session?.answers?.length})
          </h2>

          <div className="space-y-4">
            {session?.answers?.map((ans, idx) => (
              <Card key={idx} className="p-6 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-lavender-deep">Question {idx + 1}</span>
                      <Badge variant="lavender">{ans.skill}</Badge>
                    </div>
                    <p className="text-sm font-bold text-textMain leading-snug">{ans.question}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-lg font-black text-lavender-deep">{ans.score}/10</span>
                    <p className="text-[10px] text-textMuted">{ans.timeTakenSec || 0}s taken</p>
                  </div>
                </div>

                {/* Candidate Answer */}
                <div className="p-4 bg-sectionBg rounded-xl border border-cardBorder text-xs text-textMain space-y-1">
                  <p className="font-semibold text-textMuted uppercase tracking-wider text-[10px]">Candidate Answer:</p>
                  <p className="leading-relaxed whitespace-pre-wrap text-textMain">{ans.answer || '(No answer recorded)'}</p>
                </div>

                {/* AI Evaluation */}
                <div className="p-4 bg-cardSurface rounded-xl border border-cardBorder/80 text-xs space-y-3">
                  <p className="font-bold text-white text-xs">AI Evaluation Insights:</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px]">
                    <div>
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400">Strengths:</span>
                      <p className="text-textMuted mt-0.5">{ans.strengths?.join(' • ') || 'None noted'}</p>
                    </div>
                    <div>
                      <span className="font-semibold text-amber-700 dark:text-amber-400">Improvements:</span>
                      <p className="text-textMuted mt-0.5">{ans.weaknesses?.join(' • ') || 'None noted'}</p>
                    </div>
                  </div>

                  {ans.betterAnswer && (
                    <div className="p-3 bg-lavender-soft rounded-xl border border-lavender/35 text-[11px] text-textMuted">
                      <span className="font-bold text-lavender-deep">Model Executive Response: </span>
                      {ans.betterAnswer}
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Video Interview Reports (ONLY if sharedWithCompany === true) */}
        <div className="space-y-4 pt-6 border-t border-cardBorder relative z-10">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-textMain uppercase tracking-wider flex items-center gap-2">
                <Video className="w-4 h-4 text-lavender-deep" /> Shared Video Interview Reports
              </h2>
              <p className="text-xs text-textMuted">
                Video sessions where candidate explicitly granted sharing permission.
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-textMuted">
              <Shield className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
              <span>Gated by candidate consent</span>
            </div>
          </div>

          {sharedVideos.length === 0 ? (
            <Card className="p-6 text-center text-xs text-textMuted space-y-2">
              <Lock className="w-6 h-6 mx-auto text-textMuted opacity-60" />
              <p>No video interview reports have been shared by this candidate yet.</p>
              <p className="text-[11px]">
                Candidates maintain full privacy control and can choose to share their video reports upon completion.
              </p>
            </Card>
          ) : (
            <div className="space-y-3">
              {sharedVideos.map((vid) => (
                <Card key={vid._id} className="p-5 space-y-3 border-lavender/45 bg-brand/5">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-sm text-textMain">{vid.domain} Video Session</h3>
                      <p className="text-[11px] text-textMuted">
                        Completed on {new Date(vid.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex gap-4 text-right">
                      <div>
                        <span className="text-[10px] text-textMuted uppercase font-semibold">Content</span>
                        <p className="text-sm font-extrabold text-lavender-deep">{vid.overallScore}/10</p>
                      </div>
                      <div>
                        <span className="text-[10px] text-textMuted uppercase font-semibold">Delivery</span>
                        <p className="text-sm font-extrabold text-emerald-700 dark:text-emerald-400">{vid.deliveryScore}/10</p>
                      </div>
                    </div>
                  </div>

                  {vid.report?.summary && (
                    <p className="text-xs text-textMuted leading-relaxed">{vid.report.summary}</p>
                  )}
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default CompanyCandidateDetailPage;
