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

// 3. SINGLE Response Interceptor: Handles Everything
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        
        // --- A. HANDLE NO RESPONSE (Network vs Server Death) ---
        // THIS MUST BE FIRST! Otherwise `error.response.status` will crash the app.
        if (!error.response) {
            // Check if the user's browser is actually disconnected
            if (!navigator.onLine) {
                // Yes, their Wi-Fi is actually off.
                window.dispatchEvent(new Event('network-offline'));
            } else {
                // Their internet is fine, but our server didn't respond. 
                // The server is dead, booting up, or unreachable.
                //window.location.href = '/500'; 
            }
            return Promise.reject(error);
        }

        // Now it is safe to read the status code
        const status = error.response.status;
        const originalRequest = error.config;

        // --- B. HANDLE 500 INTERNAL SERVER ERROR ---
        if (status >= 500) {
            window.location.href = '/500';
            return Promise.reject(error);
        }

        // --- C. HANDLE 403 FORBIDDEN ---
        if (status === 403) {
            window.location.href = '/403';
            return Promise.reject(error);
        }

        // --- D. HANDLE 401 UNAUTHORIZED & TOKEN REFRESH ---
        if (status === 401) {
            // If it's 401, we haven't retried yet, and it's NOT the refresh endpoint itself
            if (!originalRequest._retry && !originalRequest.url.includes('/auth/refreshtoken')) {
                originalRequest._retry = true;

                try {
                    const refreshToken = localStorage.getItem('refreshToken');

                    if (!refreshToken || refreshToken === 'null' || refreshToken === 'undefined') {
                        // Dispatch event to show ErrorSession page
                        window.dispatchEvent(new Event('session-expired'));
                        return Promise.reject(error);
                    }

                    // Call Backend to get new Access Token
                    const response = await axios.post(BASE_URL + 'auth/refreshtoken', {
                        refreshToken: refreshToken
                    });

                    // Save new token
                    const { accessToken } = response.data;
                    localStorage.setItem('token', accessToken);

                    // Update header and retry original request
                    originalRequest.headers['Authorization'] = `Bearer ${accessToken}`;
                    return api(originalRequest);

                } catch (refreshError) {
                    // If refresh fails, trigger the Session Expired page
                    window.dispatchEvent(new Event('session-expired'));
                    return Promise.reject(refreshError);
                }
            } else {
                // If we already retried or the refresh token itself expired
                window.dispatchEvent(new Event('session-expired'));
            }
        }

        return Promise.reject(error);
    }
);

export default api;