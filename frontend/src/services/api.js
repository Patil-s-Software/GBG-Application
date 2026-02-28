import axios from 'axios';

const BASE_URL = process.env.REACT_APP_BASE_URL;

// 1. Create Axios Instance
const api = axios.create({
    baseURL: BASE_URL, // Ensure this matches your backend port
    headers: {
        'Content-Type': 'application/json',
    },
});

// 2. Request Interceptor: Attach Access Token (Safely)
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        
        // ✅ FIX: Check for "null" string to prevent Backend Crash
        if (token && token !== 'null' && token !== 'undefined') {
            config.headers['Authorization'] = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// 3. Response Interceptor: Handle 401 Errors (Token Expired)
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        // Check if error is 401 AND we haven't retried yet AND it's not the refresh endpoint itself
        if (
            error.response && 
            error.response.status === 401 && 
            !originalRequest._retry &&
            !originalRequest.url.includes('/auth/refreshtoken') 
        ) {
            originalRequest._retry = true;

            try {
                const refreshToken = localStorage.getItem('refreshToken');

                // ✅ FIX: Check for "null" string here too
                if (!refreshToken || refreshToken === 'null' || refreshToken === 'undefined') {
                    handleLogout();
                    return Promise.reject(error);
                }

                // 4. Call Backend to get new Access Token
                // ✅ FIX: Use relative path or baseURL variable instead of hardcoded localhost
                const response = await axios.post(BASE_URL + 'auth/refreshtoken', {
                    refreshToken: refreshToken
                });

                // 5. If successful, save new token
                const { accessToken } = response.data;
                localStorage.setItem('token', accessToken);

                // 6. Update header and retry
                originalRequest.headers['Authorization'] = `Bearer ${accessToken}`;
                return api(originalRequest);

            } catch (refreshError) {
                console.error("Session expired.", refreshError);
                handleLogout();
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    window.location.href = '/login';
};

export default api;