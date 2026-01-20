import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const ProtectedRoute = () => {
    const { user } = useAuth();

    // If no user/token found, redirect to Login
    if (!user) {
        return <Navigate to="/login" replace />;
    }

    // If user exists, render the child route (Dashboard, Groups, etc.)
    return <Outlet />;
};

export default ProtectedRoute;