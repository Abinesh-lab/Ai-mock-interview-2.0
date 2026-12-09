import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import api from '../../api/axios';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import AnimatedNumber from '../../components/common/AnimatedNumber';
import {
  Volume2,
  Mic,
  MicOff,
  Sparkles,
  ArrowRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Send,
} from 'lucide-react';

const StudentTextInterviewPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answerText, setAnswerText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [evaluation, setEvaluation] = useState(null);
  const [followUp, setFollowUp] = useState('');
  const [loadingFollowUp, setLoadingFollowUp] = useState(false);

  // Countdown timer state
  const [timeLeftSec, setTimeLeftSec] = useState(1800); // 30 min default
  const [timeTakenCurrentSec, setTimeTakenCurrentSec] = useState(0);

  // Speech Recognition state
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);

  // Fetch session on mount
  useEffect(() => {
    const fetchSession = async () => {
      try {
        const res = await api.get(`/student/sessions/${id}`);
        if (res.data?.success && res.data.data) {
          const s = res.data.data;
          setSession(s);

          // Find first unanswered question index
          const firstUnanswered = s.answers.findIndex((a) => !a.answer || a.score === 0);
          const startIdx = firstUnanswered !== -1 ? firstUnanswered : 0;
          setCurrentIdx(startIdx);

          if (s.answers[startIdx]?.answer) {
            setAnswerText(s.answers[startIdx].answer);
            if (s.answers[startIdx].score > 0) {
              setEvaluation({
                score: s.answers[startIdx].score,
                strengths: s.answers[startIdx].strengths,
                weaknesses: s.answers[startIdx].weaknesses,
                betterAnswer: s.answers[startIdx].betterAnswer,
                tip: s.answers[startIdx].tip,
              });
            }
          }
        }
      } catch (err) {
        console.warn('Failed to load interview session:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchSession();
  }, [id]);

  // Countdown timer effect
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeftSec((prev) => (prev > 0 ? prev - 1 : 0));
      setTimeTakenCurrentSec((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Web Speech API: Text-to-Speech (read question aloud)
  const handleReadAloud = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    } else {
      alert('Text-to-speech is not supported by your browser.');
    }
  };

  // Web Speech API: Speech-to-Text (Mic input)
  const toggleSpeechRecognition = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Speech recognition is not supported in this browser. Please use Chrome or Edge.');
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      let currentTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        currentTranscript += event.results[i][0].transcript;
      }
      setAnswerText((prev) => `${prev} ${currentTranscript}`.trim());
    };

    recognition.onerror = (event) => {
      console.warn('Speech recognition error:', event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  // Submit answer for evaluation
  const handleSubmitAnswer = async () => {
    if (!answerText.trim()) {
      alert('Please enter or dictate an answer before submitting.');
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    }

    setSubmitting(true);
    try {
      const res = await api.post(`/student/sessions/${id}/answer`, {
        questionIndex: currentIdx,
        answer: answerText.trim(),
        timeTakenSec: timeTakenCurrentSec,
      });

      if (res.data?.success && res.data.data) {
        setEvaluation(res.data.data.evaluation);
        setSession((prev) => {
          const updated = { ...prev };
          updated.answers[currentIdx] = res.data.data.answer;
          return updated;
        });
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to evaluate answer.');
    } finally {
      setSubmitting(false);
    }
  };

  // Generate follow-up question
  const handleAskFollowUp = async () => {
    setLoadingFollowUp(true);
    try {
      const res = await api.post(`/student/sessions/${id}/followup`, {
        questionIndex: currentIdx,
      });
      if (res.data?.success && res.data.data) {
        setFollowUp(res.data.data.followUp);
        handleReadAloud(res.data.data.followUp);
      }
    } catch (err) {
      console.warn('Failed to fetch follow-up:', err);
    } finally {
      setLoadingFollowUp(false);
    }
  };

  // Move to next question or complete interview
  const handleNextQuestion = async () => {
    const isLastQuestion = currentIdx === (session?.answers?.length || 1) - 1;

    if (isLastQuestion) {
      try {
        const res = await api.post(`/student/sessions/${id}/finish`);
        if (res.data?.success) {
          navigate(`/student/interview/${id}/result`);
        }
      } catch (err) {
        navigate(`/student/interview/${id}/result`);
      }
    } else {
      const nextIdx = currentIdx + 1;
      setCurrentIdx(nextIdx);
      const nextItem = session.answers[nextIdx];
      setAnswerText(nextItem?.answer || '');
      setEvaluation(
        nextItem?.score > 0
          ? {
              score: nextItem.score,
              strengths: nextItem.strengths,
              weaknesses: nextItem.weaknesses,
              betterAnswer: nextItem.betterAnswer,
              tip: nextItem.tip,
            }
          : null
      );
      setFollowUp(nextItem?.followUp || '');
      setTimeTakenCurrentSec(0);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen text="Setting up your interview room..." />;
  }

  const currentQuestion = session?.answers?.[currentIdx];
  const totalQuestions = session?.answers?.length || 1;
  const progressPct = Math.round(((currentIdx + 1) / totalQuestions) * 100);

  const formatTimer = (sec) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-pageBg text-textMain selection:bg-brand selection:text-textMain flex flex-col justify-between">
      {/* Top Header */}
      <header className="bg-sectionBg/90 backdrop-blur-md border-b border-cardBorder sticky top-0 z-30 shadow-lg">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-lavender-deep">
              {session?.companyId?.name || 'Technical Assessment'}
            </span>
            <p className="text-sm font-extrabold text-white">
              {session?.templateId?.role || 'Software Engineering Round'}
            </p>
          </div>

          <div className="flex items-center gap-4 sm:gap-6">
            {/* Question Counter */}
            <div className="text-right hidden sm:block">
              <span className="text-[11px] font-semibold text-textMuted uppercase">Progress</span>
              <p className="text-xs font-bold text-white">
                Question {currentIdx + 1} of {totalQuestions}
              </p>
            </div>

            {/* Countdown Timer */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-cardSurface rounded-xl font-mono text-xs font-bold text-lavender-deep border border-cardBorder shadow-inner">
              <Clock className="w-4 h-4 text-lavender-deep" />
              <span>{formatTimer(timeLeftSec)}</span>
            </div>

            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                if (window.confirm('Leave interview session? Your progress is saved.')) {
                  navigate('/student');
                }
              }}
            >
              Exit
            </Button>
          </div>
        </div>

        {/* Progress bar */}
        <div className="w-full bg-cardSurface h-1 relative overflow-hidden">
          <motion.div
            className="bg-gradient-to-r from-brand to-lavender h-1 shadow-[0_0_10px_rgba(232,255,71,0.65)]"
            initial={{ width: 0 }}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1.0] }}
          />
        </div>
      </header>

      {/* Main Interview Area */}
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 py-8 space-y-6 relative">
        <div className="absolute top-10 right-10 w-96 h-96 bg-lavender-soft blur-[120px] pointer-events-none rounded-full" />

        {/* Question Card with Read-Aloud Button */}
        <Card className="p-6 sm:p-8 space-y-4 relative z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Badge variant="lavender">{currentQuestion?.skill || 'General'}</Badge>
              <span className="text-xs font-semibold text-textMuted">
                Question #{currentIdx + 1} of {totalQuestions}
              </span>
            </div>

            {/* Read-Aloud TTS Button */}
            <Button
              size="sm"
              variant="secondary"
              icon={Volume2}
              onClick={() => handleReadAloud(currentQuestion?.question)}
            >
              Read aloud
            </Button>
          </div>

          <h2 className="text-lg sm:text-2xl font-bold text-white leading-relaxed">
            {currentQuestion?.question}
          </h2>

          {/* Follow-up question banner if unlocked */}
          <AnimatePresence>
            {followUp && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="p-4 bg-brand/15 border border-lavender/50 rounded-xl space-y-1 text-xs text-lavender-deep shadow-sm"
              >
                <p className="font-bold flex items-center gap-1.5 text-white">
                  <Sparkles className="w-3.5 h-3.5 text-lavender-deep" /> Probing Follow-Up from AI Interviewer:
                </p>
                <p className="leading-relaxed text-textMain">{followUp}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </Card>

        {/* Answer Card with Voice Recognition & Submit */}
        <Card className="p-6 sm:p-8 space-y-4 relative z-10">
          <div className="flex items-center justify-between">
            <label htmlFor="studentAnswer" className="font-bold text-xs text-textMain uppercase tracking-wider">
              Your Technical Response
            </label>

            {/* Mic Speech-to-Text Button */}
            <Button
              size="sm"
              variant={isListening ? 'danger' : 'secondary'}
              icon={isListening ? MicOff : Mic}
              onClick={toggleSpeechRecognition}
              className={isListening ? 'animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.5)]' : ''}
            >
              {isListening ? 'Listening (click to stop)...' : 'Answer by voice (Mic)'}
            </Button>
          </div>

          <textarea
            id="studentAnswer"
            rows={7}
            value={answerText}
            onChange={(e) => setAnswerText(e.target.value)}
            disabled={evaluation !== null}
            placeholder="Type your structured technical answer or use the microphone to speak your response. State your architecture approach, concurrency trade-offs, and edge case validations..."
            className="w-full p-4 text-sm bg-sectionBg border border-cardBorder rounded-xl text-textMain placeholder:text-textMuted/50 focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand leading-relaxed resize-y shadow-inner disabled:opacity-80"
          />

          {/* Answer Action Bar */}
          {!evaluation && (
            <div className="flex justify-between items-center pt-2">
              <p className="text-xs text-textMuted">
                {answerText.trim().split(/\s+/).filter(Boolean).length} words recorded
              </p>
              <Button
                variant="primary"
                loading={submitting}
                icon={Send}
                onClick={handleSubmitAnswer}
              >
                Submit for AI Evaluation
              </Button>
            </div>
          )}
        </Card>

        {/* AI Instant Feedback Card (Score, Strengths, Weaknesses, Better Answer, Tip) */}
        <AnimatePresence>
          {evaluation && (
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              transition={{ duration: 0.45, ease: [0.25, 0.1, 0.25, 1.0] }}
              className="relative z-10"
            >
              <Card className="p-6 sm:p-8 space-y-5 border-lavender/40 bg-cardSurface shadow-[0_0_30px_rgba(181,140,255,0.16)]">
                <div className="flex items-center justify-between border-b border-cardBorder pb-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-lavender-deep" />
                    <h3 className="font-bold text-base text-white">AI Instant Evaluation</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-textMuted">Answer Score:</span>
                    <span className="text-xl font-black text-lavender-deep bg-brand/20 px-3 py-0.5 rounded-xl border border-lavender/50 shadow-inner">
                      <AnimatedNumber value={evaluation.score} /> / 10
                    </span>
                  </div>
                </div>

                {/* Strengths & Weaknesses */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70 rounded-xl space-y-1.5 text-emerald-800">
                    <p className="font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" /> Strong Aspects
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-textMuted">
                      {evaluation.strengths?.map((st, i) => (
                        <li key={i}>{st}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-4 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 rounded-xl space-y-1.5 text-amber-800">
                    <p className="font-bold text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
                      <AlertCircle className="w-4 h-4" /> Areas to Deepen
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-textMuted">
                      {evaluation.weaknesses?.map((wk, i) => (
                        <li key={i}>{wk}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Model Executive Better Answer */}
                {evaluation.betterAnswer && (
                  <div className="p-4 bg-sectionBg border border-cardBorder rounded-xl text-xs space-y-1.5 shadow-inner">
                    <p className="font-bold text-lavender-deep uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-lavender-deep" /> Model Executive Answer (L4/L5 Level):
                    </p>
                    <p className="text-textMain leading-relaxed">{evaluation.betterAnswer}</p>
                  </div>
                )}

                {/* Tactical Tip */}
                {evaluation.tip && (
                  <div className="p-3 bg-lavender-soft rounded-xl border border-lavender/35 text-xs text-textMuted">
                    <span className="font-bold text-lavender-deep">Actionable Tip: </span>
                    <span className="text-textMuted">{evaluation.tip}</span>
                  </div>
                )}

                {/* Bottom Actions: Follow-up & Next Question */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-cardBorder">
                  {!followUp ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      loading={loadingFollowUp}
                      icon={HelpCircle}
                      onClick={handleAskFollowUp}
                    >
                      Ask AI Follow-Up Question
                    </Button>
                  ) : (
                    <span className="text-xs text-lavender-deep font-medium flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" /> Follow-up active
                    </span>
                  )}

                  <Button
                    variant="primary"
                    icon={ArrowRight}
                    onClick={handleNextQuestion}
                  >
                    {currentIdx === totalQuestions - 1 ? 'Finish Interview & View Debrief' : 'Proceed to Next Question'}
                  </Button>
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default StudentTextInterviewPage;
