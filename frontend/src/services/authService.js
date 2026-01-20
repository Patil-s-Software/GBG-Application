import api from './api'; // The axios interceptor file we made earlier

export const login = async (username, password) => {
    const response = await api.post('/auth/login', { username, password });
    if (response.data) {
        localStorage.setItem('token', response.data);
    }
    return response.data;
};

export const register = async (userData) => {
    // userData = { fullName, email, password }
    const response = await api.post('/auth/register', userData);
    return response.data;
};

export const logout = () => {
    localStorage.removeItem('token');
};

export const getCurrentUser = () => {
    // Optional: Decode JWT here if you need user details immediately
    return localStorage.getItem('token');
};