import api from './api';

export const getDashboardAnalytics = async (timeSpan = '6M', viewType = 'MY_SHARE') => {
    try {
        const response = await api.get('/api/analytics/dashboard', {
            params: {
                timeSpan,
                viewType
            }
        });
        return response.data;
    } catch (error) {
        console.error("Error fetching analytics data:", error);
        throw error;
    }
};