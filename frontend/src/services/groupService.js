import api from './api';

// MOCK DATA FOR A SINGLE GROUP
const MOCK_GROUP_DETAILS = {
    id: 1,
    name: "Manali Trip 🏔️",
    description: "Winter vacation expenses",
    currency: "INR",
    members: [
        { id: 101, name: "You", avatar: null },
        { id: 102, name: "Rahul", avatar: null },
        { id: 103, name: "Priya", avatar: null }
    ],
    expenses: [
        {
            id: 501,
            description: "Dinner at Cafe 1947",
            amount: 1500,
            payerName: "Rahul",
            date: "2026-01-22T20:30:00",
            category: "Food"
        },
        {
            id: 502,
            description: "Volvo Bus Tickets",
            amount: 3000,
            payerName: "You",
            date: "2026-01-21T08:00:00",
            category: "Travel"
        }
    ],
    balances: [
        { from: "You", to: "Rahul", amount: 500 }, // You owe Rahul
        { from: "Priya", to: "Rahul", amount: 500 },
        { from: "Priya", to: "You", amount: 1000 } // Priya owes You
    ],
    userTotalBalance: 500 // Positive = You get back 500 overall
};

export const getGroupDetails = async (groupId) => {
    // Simulate API Call
    return new Promise((resolve) => {
        setTimeout(() => resolve(MOCK_GROUP_DETAILS), 600);
    });
};

export const addGroup = async (groupData) => {
    await api.post("/group", groupData);
}

export const getGroups = async () => {
    return (await api.get("/group")).data;
}