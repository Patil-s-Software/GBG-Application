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


// MOCK DATA - DELETE THIS WHEN BACKEND IS READY
const MOCK_DASHBOARD_DATA = {
    balance: {
        net: 1250.00,        // Positive means you are overall rich
        totalOwed: 2000.00,  // People owe you this
        totalOwe: 750.00     // You owe people this
    },
    debts: [
        {
            userId: 101,
            name: "Rahul Sharma",
            amount: 450.00,
            avatar: null
        },
        {
            userId: 102,
            name: "Priya Patel",
            amount: 300.00,
            avatar: null
        }
    ],
    groups: [
        {
            id: 1,
            name: "Manali Trip 🏔️",
            description: "Winter vacation expenses",
            currency: "INR",
            memberCount: 5,
            userBalance: -200 // You owe 200 in this group
        },
        {
            id: 2,
            name: "Flat 402 Rent",
            description: "Monthly utilities & rent",
            currency: "INR",
            memberCount: 3,
            userBalance: 1450 // You are owed 1450 here
        },
        {
            id: 3,
            name: "Friday Lunch",
            description: "Office snacks",
            currency: "INR",
            memberCount: 8,
            userBalance: 0 // Settled up
        }
    ],
    recentActivity: [
        {
            id: 1,
            description: "Rahul added 'Dinner at Cafe'",
            groupName: "Manali Trip",
            timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(), // 5 mins ago
            type: "EXPENSE"
        },
        {
            id: 2,
            description: "You settled ₹500 with Priya",
            groupName: "Flat 402 Rent",
            timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
            type: "SETTLEMENT"
        },
        {
            id: 3,
            description: "Sneha joined the group",
            groupName: "Friday Lunch",
            timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1 day ago
            type: "SYSTEM"
        }
    ]
};

export const getDashboardData = async () => {
    // SIMULATE API CALL
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve(MOCK_DASHBOARD_DATA);
        }, 800); // 0.8 second delay
    });

    /* // REAL API CALL (Uncomment later)
    try {
        const response = await api.get('/dashboard/summary');
        return response.data;
    } catch (error) {
        throw error;
    }
    */
};