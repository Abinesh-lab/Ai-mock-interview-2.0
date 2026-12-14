import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import api from '../../api/axios';
import Sidebar from '../../components/common/Sidebar';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  Calendar,
  Sparkles,
  CheckCircle2,
  BookOpen,
  HelpCircle,
  RotateCcw,
} from 'lucide-react';

const StudentStudyPlanPage = () => {
  const [studyPlan, setStudyPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [selectedDay, setSelectedDay] = useState(1);
  const [notice, setNotice] = useState('');

  // Quick Drill inside the plan
  const [activeQuestion, setActiveQuestion] = useState(null);
  const [drillAnswer, setDrillAnswer] = useState('');
  const [evaluatingDrill, setEvaluatingDrill] = useState(false);
  const [drillEvaluation, setDrillEvaluation] = useState(null);

  const fetchStudyPlan = async () => {
    setLoading(true);
    try {
      const res = await api.get('/student/study-plan');
      if (res.data?.success && res.data.data) {
        setStudyPlan(res.data.data);
      }
    } catch (err) {
      console.warn('No existing study plan found:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudyPlan();
  }, []);

  const handleGenerateNewPlan = async () => {
    setGenerating(true);
    setNotice('');
    try {
      const res = await api.post('/student/study-plan', {
        role: 'Full Stack Software Engineer',
      });
      if (res.data?.success && res.data.data) {
        setStudyPlan(res.data.data);
        setNotice('New 7-Day AI Study Plan created based on your latest skill radar.');
      }
    } catch (err) {
      setNotice('Failed to generate study plan.');
    } finally {
      setGenerating(false);
    }
  };

  const handleEvaluateDrill = async () => {
    if (!drillAnswer.trim()) {
      alert('Please enter your practice answer first.');
      return;
    }
    setEvaluatingDrill(true);
    try {
      const dayData = studyPlan?.plan?.days?.find((d) => d.day === selectedDay);
      const res = await api.post('/student/practice', {
        skill: dayData?.focusSkill || 'Technical Practice',
        question: activeQuestion,
        answer: drillAnswer.trim(),
      });

      if (res.data?.success && res.data.data) {
        setDrillEvaluation(res.data.data.evaluation);
      }
    } catch (err) {
      alert('Failed to evaluate practice drill.');
    } finally {
      setEvaluatingDrill(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen text="Loading your 7-Day Study Plan..." />;
  }

  const days = studyPlan?.plan?.days || [];
  const currentDayData = days.find((d) => d.day === selectedDay) || days[0];

  return (
    <div className="flex min-h-screen bg-pageBg text-textMain selection:bg-brand selection:text-textMain">
      <Sidebar />

      <main className="flex-1 w-full p-6 sm:p-8 lg:p-10 space-y-6 overflow-y-auto relative">
        <div className="absolute top-0 right-10 w-96 h-96 bg-lavender-soft blur-[120px] pointer-events-none rounded-full" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-textMain tracking-tight">
              AI <span className="text-gradient-brand">7-Day Study Plan</span>
            </h1>
            <p className="text-xs sm:text-sm text-textMuted mt-1">
              Targeted daily curriculum crafted specifically to resolve your weak engineering skills.
            </p>
          </div>
          <Button
            variant="secondary"
            icon={RotateCcw}
            loading={generating}
            onClick={handleGenerateNewPlan}
            className="self-start sm:self-auto"
          >
            Regenerate Plan
          </Button>
        </div>

        {notice && (
          <div className="p-3.5 bg-lavender-soft border border-lavender/45 rounded-xl text-xs text-lavender-deep flex items-center gap-2 shadow-sm relative z-10">
            <CheckCircle2 className="w-4 h-4 text-lavender-deep shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        {!studyPlan ? (
          <Card className="p-10 text-center space-y-4 relative z-10">
            <Calendar className="w-12 h-12 text-lavender-deep mx-auto opacity-80" />
            <h3 className="text-base font-bold text-white">No Study Plan Generated Yet</h3>
            <p className="text-xs text-textMuted max-w-md mx-auto leading-relaxed">
              Our AI can synthesize your performance history into an actionable 7-day program with daily topics, tasks, and 3 practice questions per weak skill.
            </p>
            <Button
              variant="primary"
              icon={Sparkles}
              loading={generating}
              onClick={handleGenerateNewPlan}
            >
              Generate 7-Day Study Plan Now
            </Button>
          </Card>
        ) : (
          <div className="space-y-6 relative z-10">
            {/* Days Tabs (Day 1 - Day 7) with Motion layoutId */}
            <div className="flex overflow-x-auto gap-2 p-1.5 bg-sectionBg rounded-2xl border border-cardBorder">
              {days.map((d) => {
                const isSelected = selectedDay === d.day;
                return (
                  <button
                    key={d.day}
                    onClick={() => {
                      setSelectedDay(d.day);
                      setActiveQuestion(null);
                      setDrillAnswer('');
                      setDrillEvaluation(null);
                    }}
                    className={`relative px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition-colors z-10 ${
                      isSelected ? 'text-[#0E0F12]' : 'text-textMuted hover:text-textMain'
                    }`}
                  >
                    <span className="relative z-10">Day {d.day}</span>
                    {isSelected && (
                      <motion.div
                        layoutId="studyPlanDayTab"
                        className="absolute inset-0 bg-brand text-charcoal rounded-xl shadow-[0_0_12px_rgba(232,255,71,0.4)]"
                        transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Current Day Details Card */}
            {currentDayData && (
              <Card className="p-6 sm:p-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-cardBorder pb-4 gap-2">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-lavender-deep flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-lavender-deep" /> Day {currentDayData.day} Focus
                    </span>
                    <h2 className="text-xl sm:text-2xl font-bold text-white mt-1">{currentDayData.title}</h2>
                  </div>
                  <Badge variant="lavender" size="lg">
                    Skill: {currentDayData.focusSkill}
                  </Badge>
                </div>

                {/* Topics & Action Items Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
                  {/* Topics to Master */}
                  <div className="p-4 bg-sectionBg rounded-xl border border-cardBorder space-y-2">
                    <p className="font-bold text-white flex items-center gap-1.5 uppercase text-[11px] tracking-wider">
                      <BookOpen className="w-4 h-4 text-lavender-deep" /> Core Theoretical Topics:
                    </p>
                    <ul className="list-disc list-inside space-y-1.5 text-textMuted leading-relaxed">
                      {currentDayData.topics?.map((topic, i) => (
                        <li key={i}>{topic}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Daily Tasks */}
                  <div className="p-4 bg-sectionBg rounded-xl border border-cardBorder space-y-2">
                    <p className="font-bold text-white flex items-center gap-1.5 uppercase text-[11px] tracking-wider">
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400" /> Hands-on Action Items:
                    </p>
                    <ul className="list-disc list-inside space-y-1.5 text-textMuted leading-relaxed">
                      {currentDayData.actionItems?.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* 3 Practice Questions Per Weak Skill */}
                <div className="space-y-4 pt-4 border-t border-cardBorder">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-xs uppercase tracking-wider text-textMain flex items-center gap-1.5">
                      <HelpCircle className="w-4 h-4 text-lavender-deep" /> 3 High-Yield Practice Questions
                    </h3>
                    <span className="text-[11px] text-textMuted">Click a question to test your knowledge</span>
                  </div>

                  <div className="space-y-2.5">
                    {currentDayData.practiceQuestions?.map((q, idx) => (
                      <div
                        key={idx}
                        onClick={() => {
                          setActiveQuestion(q);
                          setDrillAnswer('');
                          setDrillEvaluation(null);
                        }}
                        className={`p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between text-xs ${
                          activeQuestion === q
                            ? 'bg-lavender/15 border-lavender text-white font-semibold shadow-[0_0_15px_rgba(181,140,255,0.2)]'
                            : 'bg-sectionBg border-cardBorder hover:border-lavender/50 text-textMuted'
                        }`}
                      >
                        <span className="flex-1 mr-3 leading-relaxed">
                          {idx + 1}. {q}
                        </span>
                        <Button size="sm" variant={activeQuestion === q ? 'primary' : 'secondary'}>
                          {activeQuestion === q ? 'Practicing' : 'Practice Drill'}
                        </Button>
                      </div>
                    ))}
                  </div>

                  {/* Interactive Quick Drill Box */}
                  <AnimatePresence>
                    {activeQuestion && (
                      <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 15 }}
                        className="mt-4"
                      >
                        <Card className="p-5 bg-sectionBg border-lavender/50 space-y-4 shadow-lg">
                          <div>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-lavender-deep">Selected Practice Drill</span>
                            <p className="text-sm font-bold text-white mt-1">{activeQuestion}</p>
                          </div>

                          <textarea
                            rows={4}
                            value={drillAnswer}
                            onChange={(e) => setDrillAnswer(e.target.value)}
                            placeholder="State your technical answer and trade-offs..."
                            className="w-full p-3.5 text-xs bg-cardSurface border border-cardBorder rounded-xl text-textMain placeholder:text-textMuted/50 focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand resize-y shadow-inner"
                          />

                          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                            <span className="text-[11px] text-textMuted">
                              Instant evaluation updates your skill progress rating
                            </span>
                            <Button
                              variant="primary"
                              size="sm"
                              loading={evaluatingDrill}
                              onClick={handleEvaluateDrill}
                            >
                              Evaluate Practice Answer
                            </Button>
                          </div>

                          {/* Drill Evaluation Result */}
                          {drillEvaluation && (
                            <motion.div
                              initial={{ opacity: 0, scale: 0.98 }}
                              animate={{ opacity: 1, scale: 1 }}
                              className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70 rounded-xl space-y-2 text-xs mt-3 text-emerald-800"
                            >
                              <div className="flex justify-between items-center font-bold">
                                <span className="text-emerald-700 dark:text-emerald-400">Drill Score: {drillEvaluation.score}/10</span>
                                <Badge variant={drillEvaluation.score >= 7 ? 'strong' : drillEvaluation.score >= 5 ? 'moderate' : 'weak'}>
                                  {drillEvaluation.score >= 7 ? 'Mastered' : 'Needs Polish'}
                                </Badge>
                              </div>
                              <p className="text-textMuted"><strong>Tip:</strong> {drillEvaluation.tip}</p>
                              <div className="p-3 bg-cardSurface rounded-lg border border-cardBorder text-[11px] text-textMuted">
                                <strong className="text-lavender-deep">Model Answer: </strong> {drillEvaluation.betterAnswer}
                              </div>
                            </motion.div>
                          )}
                        </Card>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </Card>
            )}

            {/* Strategic Recommendations */}
            {studyPlan?.plan?.recommendations && (
              <Card className="p-5 bg-sectionBg border-cardBorder space-y-2 text-xs">
                <p className="font-bold text-white uppercase text-[11px] tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-lavender-deep" /> AI Mentor Strategic Guidelines:
                </p>
                <ul className="list-disc list-inside space-y-1.5 text-textMuted leading-relaxed">
                  {studyPlan.plan.recommendations.map((rec, i) => (
                    <li key={i}>{rec}</li>
                  ))}
                </ul>
              </Card>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default StudentStudyPlanPage;
