import api from './api';

export const userUpdate = async (userData) => {
    const response = (await api.put('/api/user', userData)).data;
    return response;
}