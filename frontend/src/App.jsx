import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext'; // Import remains the same
import LoginForm from './features/auth/LoginForm';
import RegisterForm from './features/auth/RegisterForm';
import ProtectedRoute from './components/layout/ProtectedRoute';
import Dashboard from './features/dashboard/Dashboard';
import Layout from './components/layout/Layout';
import 'bootstrap/dist/css/bootstrap.min.css'; 
import 'bootstrap-icons/font/bootstrap-icons.css';
import GroupList from './components/common/GroupList';
import GroupDetails from './features/groups/GroupDetails';
import SettingsPage from './features/setting/SettingsPage';
import { Error403, Error404, Error500, ErrorNoInternet } from './components/errorpages';

function App() {
  // 1. RESTORED OFFLINE DETECTION LOGIC
  const [isOffline, setIsOffline] = useState(false);

 useEffect(() => {
    const handleAxiosOffline = () => setIsOffline(true);
    const handleBrowserOnline = () => setIsOffline(false);
    
    window.addEventListener('network-offline', handleAxiosOffline);
    window.addEventListener('online', handleBrowserOnline);

    return () => {
      window.removeEventListener('network-offline', handleAxiosOffline);
      window.removeEventListener('online', handleBrowserOnline);
    };
  }, []);

// EARLY RETURN: If offline, block the whole app and show the offline page
if (isOffline) {
    // We pass a function here to turn the offline state back to 'false'
    return <ErrorNoInternet onRetry={() => setIsOffline(false)} />;
  }

  return (
    <>
    {/* THE OVERLAY: Shows offline page without unmounting the app */}
      {isOffline && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: 99999 }}>
          <ErrorNoInternet onRetry={() => setIsOffline(false)} />
        </div>
      )}

      {/* THE APP: Hidden when offline, but memory and state are preserved */}
      <div style={{ display: isOffline ? 'none' : 'block' }}></div>
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          
          {/* Public Routes (No ThemeContext here) */}
          <Route path="/login" element={<LoginForm />} />
          <Route path="/register" element={<RegisterForm />} />
          <Route path="/500" element={<Error500 />} />
          

          {/* Protected Routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={
                <ThemeProvider>
                    <Layout />
                </ThemeProvider>
            }>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/groups" element={<GroupList />} />
                <Route path="/groups/:id" element={<GroupDetails/>} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="/403" element={<Error403 />} />
                {/* Catch-all for inside the app (so the 404 page keeps the sidebar layout) */}
                <Route path="*" element={<Error404 />} />
                
            </Route>
          </Route>

          {/* Default Redirect */}
          <Route path="*" element={<Navigate to="/login" replace />} />
          
        </Routes>
      </AuthProvider>
    </BrowserRouter>
    </>
  );
}

export default App;