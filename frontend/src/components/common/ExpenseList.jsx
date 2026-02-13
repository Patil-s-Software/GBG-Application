import React, { useState } from 'react';
import ExpenseItem from './ExpenseItem';
import ExpenseDetailModal from './ExpenseDetailModal';

const ExpenseList = ({ expenses }) => {
    const [selectedExpense, setSelectedExpense] = useState(null);
    const [showModal, setShowModal] = useState(false);

    if (!expenses || expenses.length === 0) {
        return (
            <div className="text-center py-5">
                <div className="display-1 text-muted opacity-25 mb-3">💸</div>
                <h5 className="text-muted">No expenses yet</h5>
                <p className="small text-muted">Add an expense to get started!</p>
            </div>
        );
    }

    const handleViewClick = (expense) => {
        setSelectedExpense(expense);
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setTimeout(() => setSelectedExpense(null), 200); // Wait for animation
    };

    return (
        <>
            <div className="list-group list-group-flush">
                {expenses.map((expense) => (
                    <ExpenseItem 
                        key={expense.id} 
                        expense={expense} 
                        onViewClick={handleViewClick} 
                    />
                ))}
            </div>

            <ExpenseDetailModal 
                show={showModal} 
                onHide={handleCloseModal} 
                expense={selectedExpense} 
            />
        </>
    );
};

export default ExpenseList;