import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import api from '../../api/axios';
import Sidebar from '../../components/common/Sidebar';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { Briefcase, Video, Play, Search, Filter, Clock, Sparkles } from 'lucide-react';
import { fadeUp, staggerContainer } from '../../utils/motion';

const StudentBrowsePage = () => {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [startingSession, setStartingSession] = useState(null);
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [search, setSearch] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/student/templates', {
        params: {
          difficulty: difficultyFilter !== 'all' ? difficultyFilter : undefined,
          role: search ? search.trim() : undefined,
        },
      });
      if (res.data?.success) {
        setTemplates(res.data.data.templates || []);
        setCourses(res.data.data.courses || []);
      }
    } catch (err) {
      console.warn('Failed to load interview templates:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [difficultyFilter]);

  const handleStartTextInterview = async (templateId, courseId) => {
    setStartingSession(templateId || courseId);
    try {
      const res = await api.post('/student/sessions', {
        templateId,
        courseId,
      });

      if (res.data?.success && res.data.data) {
        navigate(`/student/interview/${res.data.data._id}`);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to initialize interview session.');
    } finally {
      setStartingSession(null);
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
              Browse <span className="text-gradient-brand">Interview Assessments</span>
            </h1>
            <p className="text-xs sm:text-sm text-textMuted mt-1">
              Choose a hiring company rubric or standard core CS track to evaluate your competencies.
            </p>
          </div>
          <Button
            variant="secondary"
            icon={Video}
            onClick={() => navigate('/student/video-setup')}
            className="self-start sm:self-auto"
          >
            Launch AI Video Room
          </Button>
        </div>

        {/* Filter bar */}
        <Card className="p-4 sm:p-5 space-y-3 relative z-10">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-textMuted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && fetchData()}
                placeholder="Search by role (e.g. Frontend, Systems, AWS, SDE)..."
                className="w-full pl-10 pr-4 py-2 text-xs bg-sectionBg border border-cardBorder rounded-xl text-textMain placeholder:text-textMuted/50 focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand shadow-inner"
              />
            </div>
            <Button variant="primary" size="sm" onClick={fetchData}>
              Filter
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-cardBorder/60 text-xs">
            <span className="font-semibold text-textMuted flex items-center gap-1.5 mr-2">
              <Filter className="w-3.5 h-3.5 text-lavender-deep" /> Difficulty Bar:
            </span>
            {['all', 'easy', 'medium', 'hard'].map((d) => (
              <button
                key={d}
                onClick={() => setDifficultyFilter(d)}
                className={`px-3 py-1 rounded-full text-xs font-bold capitalize transition-all ${
                  difficultyFilter === d
                    ? 'bg-brand text-[#0E0F12] shadow-[0_0_12px_rgba(232,255,71,0.4)]'
                    : 'bg-sectionBg text-textMuted hover:text-textMain border border-cardBorder/50'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </Card>

        {loading ? (
          <LoadingSpinner text="Loading interview assessments..." />
        ) : (
          <div className="space-y-8 relative z-10">
            {/* Company Verified Templates */}
            <div className="space-y-4">
              <h2 className="text-sm font-bold text-textMain uppercase tracking-wider flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-lavender-deep" /> Verified Company Assessments
              </h2>

              {templates.length === 0 ? (
                <p className="text-xs text-textMuted py-4">No company templates matching current search filter.</p>
              ) : (
                <motion.div
                  variants={staggerContainer(0.08)}
                  initial="hidden"
                  animate="visible"
                  className="grid grid-cols-1 md:grid-cols-2 gap-5"
                >
                  {templates.map((tpl) => (
                    <motion.div key={tpl._id} variants={fadeUp}>
                      <Card hover className="h-full p-6 flex flex-col justify-between space-y-4 group">
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-lavender-deep uppercase tracking-wider">
                              {tpl.companyId?.name || 'Top Tech'}
                            </span>
                            <Badge variant={tpl.difficulty}>{tpl.difficulty}</Badge>
                          </div>

                          <div>
                            <h3 className="font-bold text-base text-textMain group-hover:text-lavender-deep transition-colors">
                              {tpl.title}
                            </h3>
                            <p className="text-xs text-textMuted font-medium mt-0.5">{tpl.role}</p>
                          </div>

                          <div className="flex items-center gap-3 text-xs text-textMuted">
                            <span className="flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 text-lavender-deep" /> {tpl.durationMinutes} mins
                            </span>
                            <span>•</span>
                            <span>{tpl.questionCount || 5} questions</span>
                          </div>

                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {tpl.skills?.map((s, idx) => (
                              <span key={idx} className="text-[10px] bg-lavender-soft border border-lavender/35 text-lavender-deep px-2.5 py-0.5 rounded-md font-medium">
                                {s}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="pt-4 border-t border-cardBorder/60 flex justify-end">
                          <Button
                            variant="primary"
                            size="sm"
                            icon={Play}
                            loading={startingSession === tpl._id}
                            onClick={() => handleStartTextInterview(tpl._id, null)}
                          >
                            Start Text Interview
                          </Button>
                        </div>
                      </Card>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </div>

            {/* General Course Tracks */}
            <div className="space-y-4 pt-4 border-t border-cardBorder/60">
              <h2 className="text-sm font-bold text-textMain uppercase tracking-wider flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-lavender-deep" /> Standard Curriculum Tracks
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {courses.map((c) => (
                  <Card key={c._id} hover className="p-5 flex flex-col justify-between space-y-3 group">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Badge variant="default">{c.category}</Badge>
                        <Badge variant={c.difficulty}>{c.difficulty}</Badge>
                      </div>
                      <h3 className="font-bold text-sm text-textMain group-hover:text-lavender-deep transition-colors">
                        {c.title}
                      </h3>
                      <p className="text-xs text-textMuted line-clamp-2 leading-relaxed">{c.description}</p>
                    </div>

                    <div className="pt-3 border-t border-cardBorder/60 flex justify-end">
                      <Button
                        variant="secondary"
                        size="sm"
                        icon={Play}
                        loading={startingSession === c._id}
                        onClick={() => handleStartTextInterview(null, c._id)}
                      >
                        Practice Track
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default StudentBrowsePage;
