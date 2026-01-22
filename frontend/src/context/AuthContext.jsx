// src/context/AuthContext.jsx
import { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api'; // Your Axios instance with the interceptor

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true); // Critical for "Page Refresh"

    // 1. The Function to Fetch User Data
    // We call this after login AND on page load
    const fetchCurrentUser = async () => {
        try {
            // This request will auto-include the Bearer Token via your Axios interceptor
            const response = await api.get('/api/user'); 
            setUser(response.data); // Stores { id: 1, name: "Alice", email: "..." }
        } catch (error) {
            console.error("Failed to fetch user profile", error);
            // If fetching fails (token expired), force logout
            logout();
        } finally {
            setLoading(false);
        }
    };

    // 2. Handle Page Refresh (The "Hydration" Step)
    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            fetchCurrentUser(); // Re-fetch user data using the stored token
        } else {
            setLoading(false); // No token? Just stop loading
        }
    }, []);

    // 3. Login Action
    const login = async (username, password) => {
        // Step A: Get the Token
        const response = await api.post('/auth/login', { username, password });
        
        // Step B: Save Token
        localStorage.setItem('token', response.data);
        
        // Step C: Immediately fetch user details so UI updates instantly
        await fetchCurrentUser();
    };

    // 4. Logout Action
    const logout = () => {
        localStorage.removeItem('token');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading }}>
            {/* Don't render the app until we know if the user is logged in or not */}
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);