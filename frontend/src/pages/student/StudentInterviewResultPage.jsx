import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import Sidebar from '../../components/common/Sidebar';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import AnimatedNumber from '../../components/common/AnimatedNumber';
import {
  Award,
  Sparkles,
  BarChart2,
  Calendar,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

const StudentInterviewResultPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const res = await api.get(`/student/sessions/${id}`);
        if (res.data?.success && res.data.data) {
          setSession(res.data.data);
        }
      } catch (err) {
        console.warn('Failed to load session results:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchSession();
  }, [id]);

  if (loading) {
    return <LoadingSpinner fullScreen text="Compiling your comprehensive debrief..." />;
  }

  const feedback = session?.overallFeedback || {};
  const answers = session?.answers || [];

  return (
    <div className="flex min-h-screen bg-pageBg text-textMain selection:bg-brand selection:text-textMain">
      <Sidebar />

      <main className="flex-1 w-full p-6 sm:p-8 lg:p-10 space-y-6 overflow-y-auto relative">
        <div className="absolute top-0 right-10 w-96 h-96 bg-lavender-soft blur-[120px] pointer-events-none rounded-full" />

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-textMain tracking-tight">
              Interview <span className="text-gradient-brand">Debrief & Comprehensive Evaluation</span>
            </h1>
            <p className="text-xs sm:text-sm text-textMuted mt-1">
              Completed on {new Date(session?.completedAt || session?.createdAt).toLocaleDateString()} • {session?.templateId?.role || 'Technical Track'}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Button
              variant="secondary"
              icon={BarChart2}
              onClick={() => navigate('/student/weak-areas')}
            >
              Weak Areas Radar
            </Button>
            <Button
              variant="primary"
              icon={Calendar}
              onClick={() => navigate('/student/study-plan')}
            >
              7-Day Study Plan
            </Button>
          </div>
        </div>

        {/* Score & Summary Banner */}
        <Card className="p-6 sm:p-8 bg-charcoal text-white border border-lavender/35 shadow-[0_0_30px_rgba(181,140,255,0.14)] space-y-6 relative z-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b border-cardBorder pb-6">
            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-lavender-deep flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-lavender-deep" /> Official AI Performance Grade
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-white">
                {session?.overallScore >= 8 ? 'Interview Ready • Outstanding' : session?.overallScore >= 6 ? 'Solid Foundation • Room to Polish' : 'Needs Preparation'}
              </h2>
            </div>

            <div className="flex items-center gap-3.5 bg-brand/15 p-4 rounded-2xl border border-lavender/45 shrink-0 shadow-inner">
              <Award className="w-8 h-8 text-amber-700 dark:text-amber-400" />
              <div>
                <p className="text-[11px] uppercase tracking-wider text-textMuted font-semibold">Overall Rating</p>
                <p className="text-3xl font-extrabold text-white">
                  <AnimatedNumber value={session?.overallScore || 0} /> <span className="text-sm font-normal text-textMuted">/ 10</span>
                </p>
              </div>
            </div>
          </div>

          {/* Feedback summary */}
          {feedback.summary && (
            <p className="text-xs sm:text-sm text-textMain leading-relaxed max-w-3xl">
              {feedback.summary}
            </p>
          )}

          {/* Strengths & Weaknesses Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-xs">
            <div className="bg-emerald-950/40 p-4 rounded-xl border border-emerald-800/80 space-y-2 text-emerald-800">
              <p className="font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Top Strengths
              </p>
              <ul className="list-disc list-inside space-y-1 text-textMuted text-[11px]">
                {feedback.topStrengths?.map((st, i) => (
                  <li key={i}>{st}</li>
                ))}
              </ul>
            </div>

            <div className="bg-amber-950/40 p-4 rounded-xl border border-amber-800/80 space-y-2 text-amber-800">
              <p className="font-bold text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4" /> Flagged Bottlenecks
              </p>
              <ul className="list-disc list-inside space-y-1 text-textMuted text-[11px]">
                {feedback.topWeaknesses?.map((wk, i) => (
                  <li key={i}>{wk}</li>
                ))}
              </ul>
            </div>

            <div className="bg-brand/15 p-4 rounded-xl border border-lavender/50 space-y-2 text-lavender-deep">
              <p className="font-bold text-white flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-lavender-deep" /> Next Focus Steps
              </p>
              <ul className="list-disc list-inside space-y-1 text-textMuted text-[11px]">
                {feedback.nextSteps?.map((ns, i) => (
                  <li key={i}>{ns}</li>
                ))}
              </ul>
            </div>
          </div>
        </Card>

        {/* Per-question breakdown */}
        <div className="space-y-4 pt-4 relative z-10">
          <h3 className="font-bold text-sm text-textMain uppercase tracking-wider">
            Per-Question Performance ({answers.length})
          </h3>

          <div className="space-y-4">
            {answers.map((a, idx) => (
              <Card key={idx} className="p-6 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-lavender-deep">Question #{idx + 1}</span>
                      <Badge variant="lavender">{a.skill}</Badge>
                    </div>
                    <p className="text-sm font-bold text-textMain leading-relaxed">{a.question}</p>
                  </div>
                  <span className="text-lg font-black text-lavender-deep bg-brand/15 px-3 py-1 rounded-xl border border-lavender/45">
                    {a.score}/10
                  </span>
                </div>

                <div className="p-4 bg-sectionBg rounded-xl border border-cardBorder text-xs text-textMain space-y-1">
                  <p className="font-semibold text-textMuted uppercase text-[10px]">Your Answer:</p>
                  <p className="leading-relaxed whitespace-pre-wrap text-textMain">{a.answer || '(No answer provided)'}</p>
                </div>

                {/* Better answer */}
                {a.betterAnswer && (
                  <div className="p-4 bg-lavender-soft rounded-xl border border-lavender/35 text-xs text-textMuted space-y-1">
                    <p className="font-bold text-lavender-deep uppercase text-[10px] flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-lavender-deep" /> Model Executive Answer:
                    </p>
                    <p className="text-textMain leading-relaxed">{a.betterAnswer}</p>
                  </div>
                )}
              </Card>
            ))}
          </div>
        </div>

        {/* Bottom CTA */}
        <Card className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div>
            <h4 className="font-bold text-base text-textMain">Want to practice another assessment?</h4>
            <p className="text-xs text-textMuted mt-0.5">Explore company rounds or sharpen your verbal delivery in the AI video room.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" onClick={() => navigate('/student/browse')}>
              Browse More Interviews
            </Button>
            <Button variant="primary" onClick={() => navigate('/student/weak-areas')}>
              Review Weak Areas Radar
            </Button>
          </div>
        </Card>
      </main>
    </div>
  );
};

export default StudentInterviewResultPage;
