import api from './api';

export const getDashboardData = async () => {
    try {
        const response = await api.get('/api/dashboard');
        const apiData = response.data;

        // --- THE ADAPTER ---
        // Transform the backend JSON into the exact format your React components expect
        return {
            balance: {
                net: apiData.globalSummary?.netBalance || 0,
                totalOwed: apiData.globalSummary?.totalOwedToMe || 0,
                totalOwe: apiData.globalSummary?.totalIOwe || 0
            },
            
            debts: apiData.friendBalances?.map(friend => ({
                userId: friend.friendId,
                name: friend.friendName,
                email: friend.friendEmail,
                amount: friend.amount,
                // Map the backend status to what SettlementList.jsx expects
                type: friend.status === 'OWES_YOU' ? 'OWED' : 'OWE'
            })) || [],
            
            groups: apiData.groupActivity?.map(group => ({
                id: group.groupId,
                name: group.groupName,
                // The backend API doesn't return these fields yet, so we provide safe fallbacks
                // so the ActiveGroups component doesn't crash
                category: group.category || 'OTHER',
                description: `${group.expenseCount} active expenses`,
                memberCount: group.memberCount || 1,
                totalSpent: group.totalSpent || 0
            })) || [],

            // Pass an empty array if the backend doesn't return history yet
            recentActivity: apiData.recentActivity || [] 
        };

    } catch (error) {
        throw error;
    }
};