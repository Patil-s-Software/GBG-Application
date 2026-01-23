import api from './api';

export const createExpense = async (expenseData) => {
//Example payload for add expense
// {description: "qwert", amount: 1000, groupId: 1, payerId: 101, splitType: "EQUAL",…}
// amount
// : 
// 1000
// category
// : 
// "Entertainment"
// description
// : 
// "qwert"
// groupId
// : 
// 1
// payerId
// : 
// 101
// splitType
// : 
// "EQUAL"
// splits
// : 
// [{userId: 101, amount: 333.34}, {userId: 102, amount: 333.33}, {userId: 103, amount: 333.33}]

    const response = await api.post('/expenses', expenseData);
    return response.data;
};