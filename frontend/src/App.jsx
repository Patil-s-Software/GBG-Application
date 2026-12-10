import { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { App as CapacitorApp } from '@capacitor/app';

// Contexts
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

// FIXED: Integrated the correct Named Context Providers and Components
import { UpdateProvider } from './android/UpdateChecker'; 
import { UpdateModal } from './android/UpdateModal'; 

// Layout & UI
import Layout from './components/layout/Layout';
import { Error403, Error404, Error500, ErrorNoInternet } from './components/errorpages';

// Features
import LoginForm from './features/auth/LoginForm';
import RegisterForm from './features/auth/RegisterForm';
import Dashboard from './features/dashboard/Dashboard';
import ProtectedRoute from './components/layout/ProtectedRoute';
import GroupList from './components/common/GroupList';
import GroupDetails from './features/groups/GroupDetails';
import SettingsPage from './features/setting/SettingsPage';
import Feedback from './components/feedback/Feedback';

import 'bootstrap/dist/css/bootstrap.min.css'; 
import 'bootstrap-icons/font/bootstrap-icons.css';
import ReportsDashboard from './features/reports/ReportsDashboard';

// ==========================================
// 1. HARDWARE BRIDGE (Must live inside Router)
// ==========================================
const NativeAppBridge = () => {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Safely attach the Android back button listener
    const backButtonListener = CapacitorApp.addListener('backButton', () => {
      const isRootPage = 
        location.pathname === '/' || 
        location.pathname === '/login' || 
        location.pathname === '/dashboard';

      if (isRootPage) {
        // Only exit the app if they are on a main landing screen
        CapacitorApp.exitApp();
      } else {
        // Otherwise, navigate back exactly like a web browser
        navigate(-1);
      }
    });

    return () => {
      backButtonListener.then(listener => listener.remove());
    };
  }, [location, navigate]);

  return null; // This component strictly handles background logic
};

// ==========================================
// 2. MAIN APPLICATION
// ==========================================
function App() {
  // Initialize states
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const handleOffline = () => setIsOffline(true);
    const handleOnline = () => setIsOffline(false);
    
    // Listen to standard browser networking events
    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    
    // Listen to your custom Axios interceptor events
    window.addEventListener('network-offline', handleOffline);

    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('network-offline', handleOffline);
    };
  }, []);

  return (
    <>
      {/* THE OVERLAY: Blocks interactions but keeps the app mounted underneath. */}
      {isOffline && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: 99999, backgroundColor: 'white' }}>
          <ErrorNoInternet onRetry={() => setIsOffline(!navigator.onLine)} />
        </div>
      )}

      {/* THE APP: Wrap the entire operational core inside the Update context engine */}
      <UpdateProvider>
          {/* Inject Hardware logic inside the router context */}
          <NativeAppBridge />
          
          <AuthProvider>
            
            {/* The full-screen native modal overlay wrapper */}
            <UpdateModal />

            <Routes>
              
              {/* Public Routes */}
              <Route path="/login" element={<LoginForm />} />
              <Route path="/register" element={<RegisterForm />} />
              <Route path="/500" element={<Error500 />} />
              
              {/* Protected Routes */}
              <Route element={<ProtectedRoute />}>
                <Route element = {
                  <ThemeProvider>
                    <Layout />
                  </ThemeProvider>
                }>
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/groups" element={<GroupList />} />
                  <Route path="/groups/:id" element={<GroupDetails />} />
                  <Route path="/settings" element={<SettingsPage />} />
                  <Route path="/feedback" element={<Feedback />} />
                  <Route path="/reports" element={<ReportsDashboard />} />
                  <Route path="/403" element={<Error403 />} />
                  
                  {/* Catch-all for inside the app (keeps sidebar layout intact) */}
                  <Route path="*" element={<Error404 />} />
                </Route>
              </Route>

              {/* Default Fallback Redirect */}
              <Route path="*" element={<Navigate to="/login" replace />} />
              
            </Routes>
          </AuthProvider>
      </UpdateProvider>
    </>
  );
}

export default App;
