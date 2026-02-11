import api from './api';

// Fetch the User's Groups and a generic "Net Balance"
export const getDashboardData1 = async () => {
    try {
        // Parallel requests for speed
        // 1. Get Groups
        const groupsRes = await api.get('/groups');
        
        // 2. Get Balance (If Sprint 3 isn't ready, this might fail, so we handle it)
        let balanceRes = { data: { totalOwed: 0, totalOwe: 0 } };
        try {
            balanceRes = await api.get('/users/balance'); 
        } catch (e) {
            console.warn("Balance API not ready yet, showing 0.");
        }

        return {
            groups: groupsRes.data,
            balance: balanceRes.data
        };
    } catch (error) {
        throw error;
    }
};

export const getDashboardData = async () => {
    try {
        const response = await api.get('/api/dashboard');
        return response.data;
    } catch (error) {
        throw error;
    }

};