import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';

import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';
import AuthLayout from './layouts/AuthLayout';
import ProtectedRoute from './components/navigation/ProtectedRoute';

import HomePage from './pages/public/HomePage';
import AboutPage from './pages/public/AboutPage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';
import ForgotPasswordPage from './pages/public/ForgotPasswordPage';

import DirectoryPage from './pages/shared/DirectoryPage';
import AlumniProfileDetailsPage from './pages/shared/AlumniProfileDetailsPage';
import JobsPage from './pages/shared/JobsPage';
import EventsPage from './pages/shared/EventsPage';
import EventDetailsPage from './pages/shared/EventDetailsPage';
import MyProfilePage from './pages/shared/MyProfilePage';
import NotFoundPage from './pages/shared/NotFoundPage';

import StudentDashboardPage from './pages/student/StudentDashboardPage';
import StudentMentorshipPage from './pages/student/StudentMentorshipPage';

import AlumniDashboardPage from './pages/alumni/AlumniDashboardPage';
import AlumniMentorshipPage from './pages/alumni/AlumniMentorshipPage';
import PostJobPage from './pages/alumni/PostJobPage';
import MyJobPostsPage from './pages/alumni/MyJobPostsPage';

import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import ManageUsersPage from './pages/admin/ManageUsersPage';
import ManageAlumniPage from './pages/admin/ManageAlumniPage';
import ManageJobsPage from './pages/admin/ManageJobsPage';
import ManageEventsPage from './pages/admin/ManageEventsPage';
import ManageAnnouncementsPage from './pages/admin/ManageAnnouncementsPage';
import ContentManagementPage from './pages/admin/ContentManagementPage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            {/* Public Pages */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/directory" element={<DirectoryPage basePath="/directory" isPublic />} />
              <Route
                path="/directory/:id"
                element={<AlumniProfileDetailsPage backPath="/directory" isPublic />}
              />
              <Route path="/jobs" element={<JobsPage isPublic />} />
              <Route path="/events" element={<EventsPage basePath="/events" isPublic />} />
              <Route
                path="/events/:id"
                element={<EventDetailsPage backPath="/events" isPublic />}
              />
            </Route>

            {/* Authentication Pages */}
            <Route element={<AuthLayout />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            </Route>

            {/* Student Portal */}
            <Route
              path="/student"
              element={
                <ProtectedRoute allowedRoles={['student']}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/student/dashboard" replace />} />
              <Route path="dashboard" element={<StudentDashboardPage />} />
              <Route path="profile" element={<MyProfilePage />} />
              <Route
                path="directory"
                element={<DirectoryPage basePath="/student/directory" />}
              />
              <Route
                path="directory/:id"
                element={<AlumniProfileDetailsPage backPath="/student/directory" />}
              />
              <Route path="mentorship" element={<StudentMentorshipPage />} />
              <Route path="jobs" element={<JobsPage />} />
              <Route path="events" element={<EventsPage basePath="/student/events" />} />
              <Route
                path="events/:id"
                element={<EventDetailsPage backPath="/student/events" />}
              />
            </Route>

            {/* Alumni Portal */}
            <Route
              path="/alumni"
              element={
                <ProtectedRoute allowedRoles={['alumni']}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/alumni/dashboard" replace />} />
              <Route path="dashboard" element={<AlumniDashboardPage />} />
              <Route path="profile" element={<MyProfilePage />} />
              <Route
                path="directory"
                element={<DirectoryPage basePath="/alumni/directory" />}
              />
              <Route
                path="directory/:id"
                element={<AlumniProfileDetailsPage backPath="/alumni/directory" />}
              />
              <Route path="mentorship" element={<AlumniMentorshipPage />} />
              <Route path="jobs" element={<JobsPage />} />
              <Route path="jobs/new" element={<PostJobPage />} />
              <Route path="jobs/:id/edit" element={<PostJobPage />} />
              <Route path="jobs/my-posts" element={<MyJobPostsPage />} />
              <Route path="events" element={<EventsPage basePath="/alumni/events" />} />
              <Route
                path="events/:id"
                element={<EventDetailsPage backPath="/alumni/events" />}
              />
            </Route>

            {/* Admin Portal */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboardPage />} />
              <Route path="users" element={<ManageUsersPage />} />
              <Route path="alumni" element={<ManageAlumniPage />} />
              <Route path="jobs" element={<ManageJobsPage />} />
              <Route path="events" element={<ManageEventsPage />} />
              <Route path="announcements" element={<ManageAnnouncementsPage />} />
              <Route path="content" element={<ContentManagementPage />} />
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
