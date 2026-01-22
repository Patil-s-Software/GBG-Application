import api from "./api"; // axios instance with interceptor

// ---------------- LOGIN ----------------
export const login = async (username, password) => {
    const response = await api.post("/auth/login", { username, password });

    const { token } = response.data;

    if (token) {
        localStorage.setItem("token", token);
    }

    return response.data;
};

// ---------------- REGISTER ----------------
export const register = async (userData) => {
    return (await api.post("/auth/register", userData)).data;
};

// ---------------- LOGOUT ----------------
export const logout = () => {
    localStorage.removeItem("token");
};

// // ---------------- GET CURRENT USER ----------------
// export const getCurrentUser = async () => {
//     const response = await api.get("/users");
//     return response.data;
// };

// ---------------- TOKEN UTILS ----------------
export const getToken = () => {
    return localStorage.getItem("token");
};

export const isLoggedIn = () => {
    return !!localStorage.getItem("token");
};
