// src/services/expenseService.js
import api from './api';

/**
 * Creates a new expense.
 * Can handle both single expenses (/api/expenses) and bulk/mixed bills (/api/expenses/bulk)
 */
export const createExpense = async (expenseData, endpoint = '/api/expenses') => {
    const response = await api.post(endpoint, expenseData);
    return response.data;
};

/**
 * Fetches paginated expenses for a specific group.
 * Spring Boot expects page (0-indexed) and size query parameters.
 */
export const getGroupExpenses = async (groupId, page = 0, size = 10) => {
    const response = await api.get(`/api/expenses/group/${groupId}`, {
        params: { page, size }
    });
    return response.data;
};

/**
 * Deletes an expense permanently by its ID.
 */
export const deleteExpense = async (expenseId) => {
    const response = await api.delete(`/api/expenses/${expenseId}`);
    return response.data;
};

/**
 * Updates an existing expense.
 * (Ready for when you wire up the save logic for the Edit flow in the Modal)
 */
export const updateExpense = async (expenseId, expenseData) => {
    const response = await api.put(`/api/expenses/${expenseId}`, expenseData);
    return response.data;
};

// Add this to src/services/expenseService.js
export const getExpenseDetails = async (expenseId) => {
    const response = await api.get(`/api/expenses/${expenseId}`);
    return response.data;
};