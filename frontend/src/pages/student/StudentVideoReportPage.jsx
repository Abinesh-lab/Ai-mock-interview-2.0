import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import Sidebar from '../../components/common/Sidebar';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import AnimatedNumber from '../../components/common/AnimatedNumber';
import {
  Award,
  Video,
  Sparkles,
  TrendingUp,
  CheckCircle2,
  Share2,
  Lock,
  BarChart2,
  Calendar,
} from 'lucide-react';

const StudentVideoReportPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sharing, setSharing] = useState(false);
  const [shareStatus, setShareStatus] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const res = await api.get(`/student/video-sessions/${id}`);
        if (res.data?.success && res.data.data) {
          setSession(res.data.data);
          setShareStatus(Boolean(res.data.data.sharedWithCompany));
        }
      } catch (err) {
        console.warn('Failed to load video report:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, [id]);

  const handleToggleShare = async () => {
    setSharing(true);
    setNotice('');
    const newShareState = !shareStatus;

    try {
      const res = await api.patch(`/student/video-sessions/${id}/share`, {
        share: newShareState,
      });

      if (res.data?.success) {
        setShareStatus(newShareState);
        setNotice(
          newShareState
            ? 'Report is now shared. Verified employers can view your video performance.'
            : 'Report is now private. Only you can view this report.'
        );
      }
    } catch (err) {
      setNotice('Failed to update share settings.');
    } finally {
      setSharing(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen text="Compiling your Video AI Delivery report..." />;
  }

  const turns = session?.turns || [];
  const report = session?.report || {};

  return (
    <div className="flex min-h-screen bg-pageBg text-textMain selection:bg-brand selection:text-textMain">
      <Sidebar />

      <main className="flex-1 w-full p-6 sm:p-8 lg:p-10 space-y-6 overflow-y-auto relative">
        <div className="absolute top-0 right-10 w-96 h-96 bg-lavender-soft blur-[120px] pointer-events-none rounded-full" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-textMain tracking-tight">
              AI Video Interview <span className="text-gradient-brand">Debrief & Analytics</span>
            </h1>
            <p className="text-xs sm:text-sm text-textMuted mt-1">
              {session?.domain} Assessment • {turns.length} Conversational Turns Evaluated
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Button
              variant="secondary"
              icon={BarChart2}
              onClick={() => navigate('/student/weak-areas')}
            >
              Practice weak areas
            </Button>
            <Button
              variant="primary"
              icon={Calendar}
              onClick={() => navigate('/student/study-plan')}
            >
              Open 7-Day Plan
            </Button>
          </div>
        </div>

        {notice && (
          <div className="p-3.5 bg-lavender-soft border border-lavender/45 rounded-xl text-xs text-lavender-deep flex items-center gap-2 shadow-sm relative z-10">
            <CheckCircle2 className="w-4 h-4 text-lavender-deep shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        {/* Dual Score Banner: Content Score & Delivery Score */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
          {/* Content Score Card */}
          <Card className="p-6 sm:p-8 bg-charcoal text-white border border-lavender/35 shadow-[0_0_25px_rgba(181,140,255,0.16)] space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold uppercase tracking-wider text-lavender-deep flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-lavender-deep" /> Technical Content Score
              </span>
              <Award className="w-6 h-6 text-lavender-deep" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl sm:text-5xl font-black text-white">
                <AnimatedNumber value={session?.overallScore || 0} />
              </span>
              <span className="text-sm text-lavender-deep font-medium">/ 10</span>
            </div>
            <p className="text-xs text-textMuted leading-relaxed pt-1">
              Based on technical depth, architectural trade-offs, and alignment with your resume projects.
            </p>
          </Card>

          {/* Delivery Score Card */}
          <Card className="p-6 sm:p-8 bg-charcoal text-white border border-emerald-800/40 shadow-[0_0_25px_rgba(34,197,94,0.15)] space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" /> Verbal Delivery & Presence
              </span>
              <TrendingUp className="w-6 h-6 text-emerald-700 dark:text-emerald-400" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl sm:text-5xl font-black text-white">
                <AnimatedNumber value={session?.deliveryScore || 0} />
              </span>
              <span className="text-sm text-emerald-700 dark:text-emerald-400 font-medium">/ 10</span>
            </div>
            <p className="text-xs text-textMuted leading-relaxed pt-1">
              Calculated from speaking cadence, vocal clarity, eye focus, and absence of conversational fillers.
            </p>
          </Card>
        </div>

        {/* Share With Company Toggle Card */}
        <Card className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              {shareStatus ? (
                <Share2 className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
              ) : (
                <Lock className="w-5 h-5 text-textMuted" />
              )}
              <h3 className="font-bold text-sm text-textMain">
                Share this report with hiring companies
              </h3>
            </div>
            <p className="text-xs text-textMuted max-w-xl leading-relaxed">
              When toggled ON, verified employers on MockPrep AI can inspect your delivery metrics and technical answers when reviewing your profile.
            </p>
          </div>

          <Button
            variant={shareStatus ? 'primary' : 'secondary'}
            loading={sharing}
            onClick={handleToggleShare}
          >
            {shareStatus ? 'Shared (Click to Make Private)' : 'Keep Private (Click to Share)'}
          </Button>
        </Card>

        {/* Overall Debrief Summary */}
        {report.summary && (
          <Card className="p-6 space-y-4 relative z-10">
            <div className="flex items-center gap-2 border-b border-cardBorder pb-3">
              <Sparkles className="w-5 h-5 text-lavender-deep" />
              <h3 className="font-bold text-sm text-textMain">AI Executive Assessment</h3>
            </div>
            <p className="text-xs sm:text-sm text-textMain leading-relaxed">{report.summary}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-2">
              <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70 rounded-xl space-y-1.5 text-emerald-800">
                <p className="font-bold text-emerald-700 dark:text-emerald-400">Verbal Strengths:</p>
                <ul className="list-disc list-inside space-y-1 text-textMuted text-[11px]">
                  {report.strengths?.map((st, i) => (
                    <li key={i}>{st}</li>
                  ))}
                </ul>
              </div>

              <div className="p-4 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 rounded-xl space-y-1.5 text-amber-800">
                <p className="font-bold text-amber-700 dark:text-amber-400">Delivery Improvements:</p>
                <ul className="list-disc list-inside space-y-1 text-textMuted text-[11px]">
                  {report.improvements?.map((imp, i) => (
                    <li key={i}>{imp}</li>
                  ))}
                </ul>
              </div>
            </div>
          </Card>
        )}

        {/* Per-Turn Turn Breakdown */}
        <div className="space-y-4 pt-2 relative z-10">
          <h3 className="font-bold text-sm text-textMain uppercase tracking-wider">
            Conversational Turn Breakdown ({turns.length} turns)
          </h3>

          <div className="space-y-4">
            {turns.map((turn, idx) => (
              <Card key={idx} className="p-6 space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1 flex-1">
                    <span className="text-xs font-bold text-lavender-deep">Turn #{idx + 1}</span>
                    <p className="text-sm font-bold text-textMain leading-relaxed">{turn.question}</p>
                  </div>
                  <span className="text-lg font-black text-lavender-deep bg-brand/15 px-3 py-1 rounded-xl border border-lavender/45 shrink-0">
                    {turn.score}/10
                  </span>
                </div>

                {/* Transcript */}
                <div className="p-3.5 bg-sectionBg rounded-xl border border-cardBorder text-xs text-textMain space-y-1">
                  <p className="font-semibold text-textMuted text-[10px] uppercase">Candidate Transcript:</p>
                  <p className="leading-relaxed italic text-textMain">"{turn.transcript || '(Empty response)'}"</p>
                </div>

                {/* Turn metrics */}
                <div className="flex flex-wrap items-center gap-4 text-xs text-textMuted pt-1">
                  <span>Pace: <strong className="text-white">{turn.wpm || 120} WPM</strong></span>
                  <span>•</span>
                  <span>Fillers: <strong className="text-amber-700 dark:text-amber-400">{turn.fillerCount || 0}</strong></span>
                  <span>•</span>
                  <span>Eye Focus: <strong className="text-emerald-700 dark:text-emerald-400">{turn.eyeContactPct || 85}%</strong></span>
                </div>

                {/* Turn feedback */}
                {turn.feedback && (
                  <div className="p-3 bg-lavender-soft rounded-xl border border-lavender/35 text-xs text-textMuted">
                    <span className="font-bold text-lavender-deep">AI Turn Debrief: </span>
                    {turn.feedback}
                  </div>
                )}
              </Card>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};

export default StudentVideoReportPage;
