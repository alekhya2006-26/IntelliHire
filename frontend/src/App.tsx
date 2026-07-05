import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';

// Page Imports
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import Dashboard from './pages/Dashboard';
import StartInterview from './pages/StartInterview';
import InterviewPage from './pages/InterviewPage';
import FinalReport from './pages/FinalReport';
import History from './pages/History';
import Settings from './pages/Settings';

// Layout Import
import DashboardLayout from './components/DashboardLayout';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

// Guard Component for Authenticated Sessions
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const token = localStorage.getItem('token');
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

// Route wrapper that includes the sidebar layout
const DashboardRouteWrapper = ({ children }: { children: React.ReactNode }) => {
  return (
    <ProtectedRoute>
      <DashboardLayout>{children}</DashboardLayout>
    </ProtectedRoute>
  );
};

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <Routes>
          {/* Public Views */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />

          {/* Protected Live Interview (No Sidebar layout for focus) */}
          <Route 
            path="/interview/:id" 
            element={
              <ProtectedRoute>
                <div className="min-h-screen bg-background p-6 flex items-center justify-center">
                  <InterviewPage />
                </div>
              </ProtectedRoute>
            } 
          />

          {/* Protected Workspace Layout Routes */}
          <Route 
            path="/dashboard" 
            element={
              <DashboardRouteWrapper>
                <Dashboard />
              </DashboardRouteWrapper>
            } 
          />
          <Route 
            path="/wizard" 
            element={
              <DashboardRouteWrapper>
                <StartInterview />
              </DashboardRouteWrapper>
            } 
          />
          <Route 
            path="/history" 
            element={
              <DashboardRouteWrapper>
                <History />
              </DashboardRouteWrapper>
            } 
          />
          <Route 
            path="/settings" 
            element={
              <DashboardRouteWrapper>
                <Settings />
              </DashboardRouteWrapper>
            } 
          />
          <Route 
            path="/report" 
            element={
              <DashboardRouteWrapper>
                <FinalReport />
              </DashboardRouteWrapper>
            } 
          />

          {/* Catch All Redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
      <Toaster 
        position="top-right"
        toastOptions={{
          className: 'glass-panel text-white text-xs font-semibold border-white/5 border px-4 py-3 rounded-xl shadow-2xl',
          style: {
            background: 'rgba(24, 24, 27, 0.85)',
            backdropFilter: 'blur(8px)',
            color: '#fff',
          },
          success: {
            iconTheme: {
              primary: '#10B981',
              secondary: '#fff',
            },
          },
          error: {
            iconTheme: {
              primary: '#EF4444',
              secondary: '#fff',
            },
          },
        }}
      />
    </QueryClientProvider>
  );
}
