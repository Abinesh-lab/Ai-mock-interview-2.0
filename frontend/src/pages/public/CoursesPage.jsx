import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { Search, BookOpen, ArrowRight, Video, CheckCircle2, Filter, Sparkles } from 'lucide-react';
import { fadeUp, staggerContainer } from '../../utils/motion';

const CoursesPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const categories = [
    { label: 'All Tracks', value: 'all' },
    { label: 'Technical Rounds', value: 'technical' },
    { label: 'Core CS & DSA', value: 'core-cs' },
    { label: 'Soft Skills & HR', value: 'soft-skills' },
    { label: 'AI Video Interview', value: 'video' },
  ];

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const res = await api.get('/public/courses', {
        params: {
          category: selectedCategory !== 'all' ? selectedCategory : undefined,
          q: search ? search.trim() : undefined,
        },
      });
      if (res.data?.success) {
        setCourses(res.data.data);
      }
    } catch (err) {
      console.warn('Failed to fetch courses:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, [selectedCategory]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchCourses();
  };

  const handleEnroll = (course) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (user?.role === 'student') {
      if (course.category === 'video') {
        navigate('/student/video-setup');
      } else {
        navigate('/student/browse');
      }
    } else {
      navigate('/courses');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-textMain selection:bg-brand selection:text-charcoal">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-24 pb-14 space-y-10 relative">
        {/* Ambient Top Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-64 bg-lavender/12 blur-[120px] pointer-events-none rounded-full" />

        {/* Page Header */}
        <div className="max-w-3xl space-y-4 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-lavender-soft border border-lavender/45 text-lavender-deep text-xs font-semibold backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 text-lavender-mid" /> Official Curriculum Tracks
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-textMain tracking-tight">
            Curated <span className="text-gradient-brand">Interview Tracks</span>
          </h1>
          <p className="text-sm sm:text-base text-textMuted leading-relaxed">
            Target specific engineering domains. Every curriculum track is loaded with real-world scenarios, architectural challenges, behavioral prompts, and adaptive AI score evaluations.
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-cardSurface p-4 sm:p-5 rounded-2xl border border-cardBorder shadow-[0_4px_24px_rgba(0,0,0,0.5)] space-y-4 relative z-10 backdrop-blur-md">
          <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-textMuted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by topic, skill (e.g. React, System Design, Docker), or title..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-sectionBg border border-cardBorder rounded-xl text-textMain placeholder:text-textMuted/50 focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand transition-all shadow-inner"
              />
            </div>
            <Button type="submit" variant="primary">
              Search Tracks
            </Button>
          </form>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-cardBorder/60">
            <span className="text-xs font-semibold text-textMuted flex items-center gap-1.5 mr-2">
              <Filter className="w-3.5 h-3.5 text-brand-light" /> Track Filter:
            </span>
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat.value;
              return (
                <button
                  key={cat.value}
                  onClick={() => setSelectedCategory(cat.value)}
                  className={`relative text-xs font-bold px-3.5 py-1.5 rounded-full transition-all ${
                    isSelected
                      ? 'text-[#0E0F12] shadow-[0_0_14px_rgba(232,255,71,0.35)]'
                      : 'text-textMuted hover:text-textMain hover:bg-sectionBg border border-transparent hover:border-cardBorder'
                  }`}
                >
                  <span className="relative z-10">{cat.label}</span>
                  {isSelected && (
                    <motion.div
                      layoutId="coursesCatPill"
                      className="absolute inset-0 bg-brand text-charcoal rounded-full"
                      transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Courses Grid */}
        {loading ? (
          <LoadingSpinner text="Loading courses catalog..." />
        ) : courses.length === 0 ? (
          <Card className="text-center py-16 space-y-4">
            <BookOpen className="w-12 h-12 text-textMuted mx-auto" />
            <h3 className="text-lg font-bold text-textMain">No courses found</h3>
            <p className="text-sm text-textMuted max-w-sm mx-auto">
              We couldn't find any courses matching your search filter. Try clearing filters or searching for different keywords.
            </p>
            <Button
              variant="secondary"
              onClick={() => {
                setSearch('');
                setSelectedCategory('all');
              }}
            >
              Reset filters
            </Button>
          </Card>
        ) : (
          <motion.div
            variants={staggerContainer(0.08)}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 relative z-10"
          >
            {courses.map((course) => (
              <motion.div key={course._id || course.slug} variants={fadeUp}>
                <Card hover className="h-full flex flex-col justify-between p-6 group">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Badge variant={course.category === 'video' ? 'lavender' : 'default'}>
                        {course.category}
                      </Badge>
                      <Badge variant={course.difficulty}>{course.difficulty}</Badge>
                    </div>

                    <div>
                      <h3 className="font-bold text-lg text-textMain mb-2 group-hover:text-brand-light transition-colors">
                        {course.title}
                      </h3>
                      <p className="text-sm text-textMuted leading-relaxed line-clamp-3">
                        {course.description}
                      </p>
                    </div>

                    {/* Skills tags */}
                    <div className="pt-2 flex flex-wrap gap-1.5">
                      {course.skills?.slice(0, 5).map((skill, idx) => (
                        <span
                          key={idx}
                          className="text-[11px] font-medium bg-brand/10 text-brand-light border border-brand/20 px-2.5 py-0.5 rounded-md"
                        >
                          {skill}
                        </span>
                      ))}
                      {(course.skills?.length || 0) > 5 && (
                        <span className="text-[11px] font-medium text-textMuted px-1 py-0.5">
                          +{course.skills.length - 5} more
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="pt-6 mt-6 border-t border-cardBorder/60 flex items-center justify-between">
                    <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> AI Graded
                    </span>
                    <Button
                      size="sm"
                      variant={course.category === 'video' ? 'primary' : 'secondary'}
                      icon={course.category === 'video' ? Video : ArrowRight}
                      onClick={() => handleEnroll(course)}
                    >
                      {course.category === 'video' ? 'Start Video Mock' : 'Practice Now'}
                    </Button>
                  </div>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default CoursesPage;
