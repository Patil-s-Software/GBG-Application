import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:8080', // Matches Backend Port
});

// 1. Request Interceptor: Attach the Token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            // This adds "Authorization: Bearer eyJhbGci..." to the header
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// 2. Response Interceptor: Handle "Token Expired"
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 403) {
            // Token is invalid/expired -> Force Logout
            // localStorage.removeItem('token');
            // window.location.href = '/login';
            console.log("Eroor: " + error);
            
        }
        return Promise.reject(error);
    }
);

export default api;