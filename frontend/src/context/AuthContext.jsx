import { createContext, useState, useEffect, useContext, useCallback } from 'react';
import api from '../services/api'; 

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isSessionExpired, setIsSessionExpired] = useState(false);
    // 1. Define Logout
    const logout = useCallback(() => {
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        setUser(null);
        setIsSessionExpired(false);
        // Optional: window.location.href = '/login'; 
    }, []);

        // ── 2. Session Expiry (called by axios interceptor on 401) ───────────────
    const handleSessionExpiry = useCallback(() => {
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        setUser(null);
        setIsSessionExpired(true); // triggers <ErrorSession /> in ProtectedRoute
    }, []);

    // 3. Fetch User Data (Single Source of Truth)
    const fetchCurrentUser = useCallback(async () => {
        try {
            // This calls your specialized endpoint to get the full profile
            const response = await api.get('/api/user'); 
            setUser(response.data); 
            setIsSessionExpired(false); // reset if user loaded fine 
        } catch (error) {
            //  Protect the session during network drops or backend crashes
            if (!error.response || error.response.status >= 500) {
                console.warn("Network or server error detected. Preserving session.");
                return; // STOP HERE! Do not wipe the tokens or logout.
            }
            console.error("Failed to fetch user profile", error);
               // 401 = session expired, anything else = just log out cleanly
            if (error.response?.status === 401) {
                handleSessionExpiry();
            } else {
                logout();
            }
        } finally {
            setLoading(false);
        }
    }, [logout, handleSessionExpiry]);

    // 3. Handle Page Refresh (Hydration)
    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            fetchCurrentUser();
        } else {
            setLoading(false);
        }
    }, [fetchCurrentUser]);

        // ── 5. Listen for session-expired event from axios interceptor ───────────
    useEffect(() => {
        const onExpiry = () => handleSessionExpiry();
        window.addEventListener('session-expired', onExpiry);
        return () => window.removeEventListener('session-expired', onExpiry);
    }, [handleSessionExpiry]);

    // 4. Login Action
    const login = async (username, password) => {
        // Step A: Call Login API just to get tokens
        const response = await api.post('/auth/login', { username, password });
        
        const { token, refreshToken } = response.data;

        // Step B: Save Tokens
        localStorage.setItem('token', token);
        localStorage.setItem('refreshToken', refreshToken);

        // Step C: Call the User API to get the actual profile data
        // We await this so the UI doesn't "flash" logged in before data is ready
        await fetchCurrentUser();
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading, isSessionExpired, handleSessionExpiry }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);