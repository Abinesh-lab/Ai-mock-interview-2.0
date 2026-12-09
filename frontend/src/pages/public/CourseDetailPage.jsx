import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Play,
  Video,
  Clock,
  Building2,
} from 'lucide-react';

const CourseDetailPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [startingSession, setStartingSession] = useState(false);

  useEffect(() => {
    const fetchCourse = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/public/courses/${slug}`);
        if (res.data?.success && res.data.data) {
          setCourse(res.data.data);
        } else {
          setErrorMsg('Course not found.');
        }
      } catch (err) {
        setErrorMsg('Failed to load course details.');
      } finally {
        setLoading(false);
      }
    };
    fetchCourse();
  }, [slug]);

  const handleStartPractice = async (templateId = null) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (user?.role !== 'student') {
      alert('Practice sessions are intended for student candidate accounts. Please sign in as a student.');
      return;
    }

    if (course?.category === 'video') {
      navigate('/student/video-setup');
      return;
    }

    setStartingSession(true);
    try {
      const res = await api.post('/student/sessions', {
        courseId: course._id,
        templateId: templateId || undefined,
      });

      if (res.data?.success && res.data.data) {
        navigate(`/student/interview/${res.data.data._id}`);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to start practice round.');
    } finally {
      setStartingSession(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-pageBg">
        <Navbar />
        <main className="flex-1 max-w-5xl mx-auto w-full p-8">
          <LoadingSpinner fullScreen text="Loading course curriculum..." />
        </main>
        <Footer />
      </div>
    );
  }

  if (errorMsg || !course) {
    return (
      <div className="min-h-screen flex flex-col bg-pageBg">
        <Navbar />
        <main className="flex-1 max-w-3xl mx-auto w-full p-8 text-center space-y-4 my-auto">
          <BookOpen className="w-12 h-12 text-textMuted mx-auto" />
          <h1 className="text-xl font-bold text-textMain">Course Track Not Found</h1>
          <p className="text-xs text-textMuted">The requested course slug does not exist or has been unpublished.</p>
          <Button variant="primary" onClick={() => navigate('/courses')}>
            Return to Courses Catalog
          </Button>
        </main>
        <Footer />
      </div>
    );
  }

  const relatedTemplates = course.relatedTemplates || [];

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-textMain">
      <Navbar />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-24 pb-12 space-y-8">
        {/* Back Link */}
        <Link
          to="/courses"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-textMuted hover:text-brand transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to all courses
        </Link>

        {/* Hero Card */}
        <Card className="p-8 space-y-6 bg-gradient-to-br from-cardSurface to-sectionBg border-lavender/30 shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-cardBorder pb-4">
            <div className="flex items-center gap-2">
              <Badge variant={course.category === 'video' ? 'lavender' : 'default'} size="lg">
                {course.category}
              </Badge>
              <Badge variant={course.difficulty} size="lg">
                {course.difficulty} Difficulty
              </Badge>
            </div>
            <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" /> AI Evaluated Curriculum
            </span>
          </div>

          <div className="space-y-3">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-textMain tracking-tight">
              {course.title}
            </h1>
            <p className="text-sm sm:text-base text-textMuted leading-relaxed max-w-3xl">
              {course.description}
            </p>
          </div>

          {/* Covered Skills */}
          <div className="space-y-2 pt-2">
            <p className="text-xs font-bold uppercase tracking-wider text-textMuted">
              Core Skills Tested in this Track:
            </p>
            <div className="flex flex-wrap gap-2">
              {course.skills?.map((s, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 bg-sectionBg border border-lavender/35 rounded-lg text-xs font-semibold text-lavender-deep"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>

          {/* Action Call */}
          <div className="pt-4 border-t border-cardBorder flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs text-textMuted flex items-center gap-2">
              <Clock className="w-4 h-4 text-brand" />
              <span>30-minute practice simulation with instant scoring</span>
            </div>
            <Button
              variant="primary"
              size="lg"
              loading={startingSession}
              icon={course.category === 'video' ? Video : Play}
              onClick={() => handleStartPractice()}
            >
              {course.category === 'video' ? 'Launch AI Video Mock' : 'Start Track Mock Interview'}
            </Button>
          </div>
        </Card>

        {/* Related Company Templates */}
        {relatedTemplates.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-brand" />
              <h2 className="text-base font-bold text-textMain">
                Employer Assessments Linked to this Track
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {relatedTemplates.map((tpl) => (
                <Card key={tpl._id} className="p-5 flex flex-col justify-between space-y-3">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-brand uppercase">
                        {tpl.companyId?.name || 'Partner Tech'}
                      </span>
                      <Badge variant={tpl.difficulty}>{tpl.difficulty}</Badge>
                    </div>
                    <h3 className="font-bold text-sm text-textMain">{tpl.title}</h3>
                    <p className="text-xs text-textMuted">{tpl.role}</p>
                  </div>

                  <div className="pt-3 border-t border-cardBorder flex justify-end">
                    <Button
                      variant="secondary"
                      size="sm"
                      icon={Play}
                      onClick={() => handleStartPractice(tpl._id)}
                    >
                      Practice for {tpl.companyId?.name?.split(' ')[0] || 'Company'}
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default CourseDetailPage;

