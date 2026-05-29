import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import AuthContext from './context/AuthContextObject';
import Login from './pages/Login';
import Register from './pages/Register';
import DashboardLayout from './layouts/DashboardLayout';
import DashboardHome from './pages/DashboardHome';
import Employees from './pages/Employees';
import Attendance from './pages/Attendance';
import Leaves from './pages/Leaves';
import LeavePolicies from './pages/LeavePolicies';
import Payroll from './pages/Payroll';
import Documents from './pages/Documents';
import Settings from './pages/Settings';
import AuditLogs from './pages/AuditLogs';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Announcements from './pages/Announcements';
import Performance from './pages/Performance';
import Recruitment from './pages/Recruitment';
import MyProfile from './pages/MyProfile';
import Onboarding from './pages/Onboarding';
import Training from './pages/Training';
import AppErrorBoundary from './components/AppErrorBoundary';
import { GoogleOAuthProvider } from '@react-oauth/google';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = React.useContext(AuthContext);

  if (loading) return <div className="h-screen w-screen flex items-center justify-center text-white">Loading...</div>;

  if (!user) return <Navigate to="/login" replace />;

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

function App() {
  return (
    <AppErrorBoundary>
      <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
        <AuthProvider>
          <Router>
            <Routes>
              <Route path="/" element={<Navigate to="/login" replace />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password/:token" element={<ResetPassword />} />
              
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }>
                <Route index element={<DashboardHome />} />
                <Route path="my-profile" element={<MyProfile />} />
                <Route path="employees" element={<Employees />} />
                <Route path="attendance" element={<Attendance />} />
                <Route path="leaves" element={<Leaves />} />
                <Route path="leave-policies" element={
                  <ProtectedRoute allowedRoles={['Admin', 'HR']}>
                    <LeavePolicies />
                  </ProtectedRoute>
                } />
                <Route path="payroll" element={<Payroll />} />
                <Route path="documents" element={<Documents />} />
                <Route path="announcements" element={<Announcements />} />
                <Route path="performance" element={<Performance />} />
                <Route path="recruitment" element={
                  <ProtectedRoute allowedRoles={['Admin', 'HR']}>
                    <Recruitment />
                  </ProtectedRoute>
                } />
                <Route path="onboarding" element={<Onboarding />} />
                <Route path="training" element={<Training />} />
                <Route path="settings" element={<Settings />} />
                <Route path="audit-logs" element={
                  <ProtectedRoute allowedRoles={['Admin', 'HR']}>
                    <AuditLogs />
                  </ProtectedRoute>
                } />
              </Route>
            </Routes>
          </Router>
        </AuthProvider>
      </GoogleOAuthProvider>
    </AppErrorBoundary>
  );
}

export default App;
