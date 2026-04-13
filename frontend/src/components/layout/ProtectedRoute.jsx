import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ErrorSession } from '../errorpages';

const ProtectedRoute = () => {
    const { user, loading, isSessionExpired } = useAuth();

    //  Prevent premature redirects while AuthContext is initially checking tokens
    if (loading) {
        return <div>Loading...</div>; // You can replace this with a spinner component later
    }

    // THE INTERCEPTOR: If session expired, show the error page inside the layout
    if (isSessionExpired) {
        return <ErrorSession />;
    }
    if (!user) {
        return <Navigate to="/login" replace />;
    }

    // If user exists, render the child route (Dashboard, Groups, etc.)
    return <Outlet />;
};

export default ProtectedRoute;