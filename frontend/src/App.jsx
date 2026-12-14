import React, { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { MotionConfig, AnimatePresence, motion } from 'motion/react';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import InterviewAmbientBg from './components/common/InterviewAmbientBg';

// Public Pages
import HomePage from './pages/public/HomePage';
import CoursesPage from './pages/public/CoursesPage';
import CourseDetailPage from './pages/public/CourseDetailPage';
import AboutPage from './pages/public/AboutPage';
import ContactPage from './pages/public/ContactPage';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Superadmin Page
import SuperadminDashboardPage from './pages/superadmin/SuperadminDashboardPage';

// Admin Pages
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminCoursesPage from './pages/admin/AdminCoursesPage';
import AdminQuestionsPage from './pages/admin/AdminQuestionsPage';
import AdminSessionsPage from './pages/admin/AdminSessionsPage';
import AdminMessagesPage from './pages/admin/AdminMessagesPage';

// Company Pages
import CompanyDashboardPage from './pages/company/CompanyDashboardPage';
import CompanyTemplatesPage from './pages/company/CompanyTemplatesPage';
import CompanyResultsPage from './pages/company/CompanyResultsPage';
import CompanyCandidateDetailPage from './pages/company/CompanyCandidateDetailPage';
import CompanyProfilePage from './pages/company/CompanyProfilePage';

// Student Pages
import StudentDashboardPage from './pages/student/StudentDashboardPage';
import StudentProfilePage from './pages/student/StudentProfilePage';
import StudentBrowsePage from './pages/student/StudentBrowsePage';
import StudentTextInterviewPage from './pages/student/StudentTextInterviewPage';
import StudentInterviewResultPage from './pages/student/StudentInterviewResultPage';
import StudentWeakAreasPage from './pages/student/StudentWeakAreasPage';
import StudentStudyPlanPage from './pages/student/StudentStudyPlanPage';
import StudentVideoSetupPage from './pages/student/StudentVideoSetupPage';
import StudentVideoInterviewPage from './pages/student/StudentVideoInterviewPage';
import StudentVideoReportPage from './pages/student/StudentVideoReportPage';
import StudentHistoryPage from './pages/student/StudentHistoryPage';

function App() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [location.pathname]);

  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <AuthProvider>
          <div className="min-h-screen bg-pageBg text-textMain relative">
            <InterviewAmbientBg variant="full" />
            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="min-h-screen bg-transparent text-textMain relative z-10"
              >
            <Routes location={location}>
              {/* Public Routes */}
              <Route path="/" element={<HomePage />} />
              <Route path="/courses" element={<CoursesPage />} />
              <Route path="/courses/:slug" element={<CourseDetailPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />

              {/* Auth Routes */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/superadmin-portal" element={<LoginPage initialSuperadmin={true} />} />
              <Route path="/register" element={<RegisterPage />} />

              {/* Superadmin Control Center */}
              <Route
                path="/superadmin"
                element={
                  <ProtectedRoute allowedRoles={['superadmin']}>
                    <SuperadminDashboardPage />
                  </ProtectedRoute>
                }
              />

              {/* Admin Portal (Protected) */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminUsersPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/courses"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminCoursesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/questions"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminQuestionsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/sessions"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminSessionsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/messages"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminMessagesPage />
                  </ProtectedRoute>
                }
              />

              {/* Company Portal (Protected) */}
              <Route
                path="/company"
                element={
                  <ProtectedRoute allowedRoles={['company']}>
                    <CompanyDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/company/templates"
                element={
                  <ProtectedRoute allowedRoles={['company']}>
                    <CompanyTemplatesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/company/results"
                element={
                  <ProtectedRoute allowedRoles={['company']}>
                    <CompanyResultsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/company/results/:sessionId"
                element={
                  <ProtectedRoute allowedRoles={['company']}>
                    <CompanyCandidateDetailPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/company/profile"
                element={
                  <ProtectedRoute allowedRoles={['company']}>
                    <CompanyProfilePage />
                  </ProtectedRoute>
                }
              />

              {/* Student Portal (Protected) */}
              <Route
                path="/student"
                element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <StudentDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/profile"
                element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <StudentProfilePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/browse"
                element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <StudentBrowsePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/interview/:id"
                element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <StudentTextInterviewPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/interview/:id/result"
                element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <StudentInterviewResultPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/weak-areas"
                element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <StudentWeakAreasPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/study-plan"
                element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <StudentStudyPlanPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/video-setup"
                element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <StudentVideoSetupPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/video-room/:id"
                element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <StudentVideoInterviewPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/video-report/:id"
                element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <StudentVideoReportPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/history"
                element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <StudentHistoryPage />
                  </ProtectedRoute>
                }
              />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
              </motion.div>
            </AnimatePresence>
          </div>
        </AuthProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}

export default App;
