import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';

// Public Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Unauthorized from './pages/Unauthorized';
import NotFound from './pages/NotFound';

// Citizen Pages
import CitizenDashboard from './pages/citizen/CitizenDashboard';
import MyChallans from './pages/citizen/MyChallans';
import ChallanDetails from './pages/citizen/ChallanDetails';
import PaymentHistory from './pages/citizen/PaymentHistory';
import Profile from './pages/citizen/Profile';

// Traffic Police Pages
import PoliceDashboard from './pages/police/PoliceDashboard';
import CreateChallan from './pages/police/CreateChallan';
import ManageChallans from './pages/police/ManageChallans';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageUsers from './pages/admin/ManageUsers';
import ManageAllChallans from './pages/admin/ManageAllChallans';
import AuditLogs from './pages/admin/AuditLogs';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              fontSize: '13px',
              fontWeight: 500,
            },
          }}
        />
        <Routes>
          {/* Public Routes */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/unauthorized" element={<Unauthorized />} />
          </Route>

          {/* Citizen Dashboard Routes */}
          <Route
            path="/citizen"
            element={
              <ProtectedRoute allowedRoles={['CITIZEN']}>
                <DashboardLayout title="Citizen Portal Dashboard" />
              </ProtectedRoute>
            }
          >
            <Route index element={<CitizenDashboard />} />
            <Route path="challans" element={<MyChallans />} />
            <Route path="challans/:id" element={<ChallanDetails />} />
            <Route path="payments" element={<PaymentHistory />} />
            <Route path="profile" element={<Profile />} />
          </Route>

          {/* Traffic Police Dashboard Routes */}
          <Route
            path="/police"
            element={
              <ProtectedRoute allowedRoles={['TRAFFIC_POLICE', 'ADMIN']}>
                <DashboardLayout title="Traffic Police Enforcement Portal" />
              </ProtectedRoute>
            }
          >
            <Route index element={<PoliceDashboard />} />
            <Route path="create" element={<CreateChallan />} />
            <Route path="challans" element={<ManageChallans />} />
          </Route>

          {/* Admin Dashboard Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <DashboardLayout title="System Administration Console" />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="users" element={<ManageUsers />} />
            <Route path="challans" element={<ManageAllChallans />} />
            <Route path="audit-logs" element={<AuditLogs />} />
          </Route>

          {/* Fallbacks */}
          <Route path="/404" element={<NotFound />} />
          <Route
            path="*"
            element={
              <PublicLayout />
            }
          >
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
