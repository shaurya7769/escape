import React, { useState } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
} from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import useAuthStore from './hooks/useAuthStore';
import Sidebar from './components/shared/Sidebar';
import LoginPage from './pages/LoginPage';
import CoachDashboard from './pages/CoachDashboard';
import StudentDashboard from './pages/StudentDashboard';
import AdminDashboard from './pages/AdminDashboard';
import BatchDetailPage from './pages/BatchDetailPage';
import SocialFeed from './components/SocialFeed';
import SettingsPage from './pages/SettingsPage';
import './styles/globals.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 1000 * 60 * 2, // 2 min
      refetchOnWindowFocus: false,
    },
  },
});

// ============================================
// PROTECTED LAYOUT — Sidebar + Content
// ============================================
const AppLayout = ({ allowedRoles }) => {
  const { isAuthenticated, user } = useAuthStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    // Redirect to their correct dashboard
    const roleRoutes = { admin: '/admin', coach: '/coach', student: '/student' };
    return <Navigate to={roleRoutes[user?.role] || '/login'} replace />;
  }

  return (
    <div className="app-layout">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.6)',
            zIndex: 99,
          }}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <Sidebar
        mobileOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="main-content">
        {/* Mobile header */}
        <div
          className="page-header"
          style={{ display: 'flex', alignItems: 'center', gap: '12px' }}
        >
          {/* Hamburger (mobile) */}
          <button
            className="btn btn--ghost btn--sm"
            style={{ display: 'none' }}
            id="mobile-menu-btn"
            onClick={() => setSidebarOpen(true)}
          >
            ☰
          </button>

          <div style={{ flex: 1 }} />

          <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
            {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
          </div>
        </div>

        <Outlet />
      </main>

      <style>{`
        @media (max-width: 768px) {
          #mobile-menu-btn { display: flex !important; }
        }
      `}</style>
    </div>
  );
};

// ============================================
// ROOT REDIRECT
// ============================================
const RootRedirect = () => {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated()) return <Navigate to="/login" replace />;

  const routes = { admin: '/admin', coach: '/coach', student: '/student' };
  return <Navigate to={routes[user?.role] || '/login'} replace />;
};

// ============================================
// APP
// ============================================
const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/login" element={<LoginPage />} />

          {/* Root redirect */}
          <Route path="/" element={<RootRedirect />} />

          {/* Admin Routes */}
          <Route element={<AppLayout allowedRoles={['admin']} />}>
            <Route path="/admin" element={<AdminDashboard />} />
          </Route>

          {/* Coach Routes */}
          <Route element={<AppLayout allowedRoles={['coach', 'admin']} />}>
            <Route path="/coach" element={<CoachDashboard />} />
            <Route path="/coach/batches/:batchId" element={<BatchDetailPage />} />
          </Route>

          {/* Common Authenticated Routes */}
          <Route element={<AppLayout allowedRoles={['student', 'coach', 'admin']} />}>
            <Route path="/student" element={<StudentDashboard />} />
            <Route path="/social" element={<SocialFeed />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>

          {/* 404 */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>

      <Toaster
        position="bottom-right"
        toastOptions={{
          duration: 3500,
          style: {
            background: 'var(--color-surface)',
            color: 'var(--color-text-primary)',
            border: '1px solid var(--color-border)',
            fontFamily: 'var(--font-body)',
            fontSize: '0.875rem',
          },
          success: {
            iconTheme: { primary: 'var(--color-success)', secondary: 'var(--color-bg)' },
          },
          error: {
            iconTheme: { primary: 'var(--color-danger)', secondary: 'var(--color-bg)' },
          },
        }}
      />
    </QueryClientProvider>
  );
};

export default App;
