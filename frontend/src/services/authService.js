import api from "./api"; 

export const login = async (username, password) => {
    // Matches AuthController @PostMapping("/auth/login")
    const response = await api.post('/auth/login', { username, password });
    
    if (response.data.token) {
        
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('refreshToken', response.data.refreshToken); 
        localStorage.setItem('user', JSON.stringify(response.data));
    }
    return response.data;
};

export const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    window.location.href = '/login';
};

export const register = async (userData) => {
    // Matches AuthController @PostMapping("/auth/register")
    const response = await api.post("/auth/register", userData);
    return response.data;
};