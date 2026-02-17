// src/context/AuthContext.jsx
import { createContext, useState, useEffect, useContext, useCallback } from 'react';
import api from '../services/api'; 

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // 1. Define Logout
    const logout = useCallback(() => {
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        setUser(null);
        // Optional: window.location.href = '/login'; 
    }, []);

    // 2. Fetch User Data (Single Source of Truth)
    const fetchCurrentUser = useCallback(async () => {
        try {
            // This calls your specialized endpoint to get the full profile
            const response = await api.get('/api/user'); 
            setUser(response.data); 
        } catch (error) {
            console.error("Failed to fetch user profile", error);
            logout(); // If the token is bad, clear everything
        } finally {
            setLoading(false);
        }
    }, [logout]);

    // 3. Handle Page Refresh (Hydration)
    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            fetchCurrentUser();
        } else {
            setLoading(false);
        }
    }, [fetchCurrentUser]);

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
        <AuthContext.Provider value={{ user, login, logout, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);