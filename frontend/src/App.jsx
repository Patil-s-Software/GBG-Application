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

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        {/* Note: ThemeProvider is removed from here */}
        <Routes>
          
          {/* Public Routes (No ThemeContext here) */}
          <Route path="/login" element={<LoginForm />} />
          <Route path="/register" element={<RegisterForm />} />

          {/* Protected Routes */}
          <Route element={<ProtectedRoute />}>
            {/* We apply ThemeProvider ONLY here. 
                This ensures Sidebar, Navbar, and Dashboard get the theme,
                but Login/Register do not.
            */}
            <Route element={
                <ThemeProvider>
                    <Layout />
                </ThemeProvider>
            }>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/groups" element={<GroupList />} />
                <Route path="/groups/:id" element={<GroupDetails/>} />
                <Route path="/settings" element={<SettingsPage />} />
            </Route>
          </Route>

          {/* Default Redirect */}
          <Route path="*" element={<Navigate to="/login" replace />} />
          
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;