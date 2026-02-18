import React, { useState, useEffect } from 'react'; 
// Added useEffect for resetting visible expense count when expense list updates
import ExpenseItem from './ExpenseItem';
import ExpenseDetailModal from './ExpenseDetailModal';

const ExpenseList = ({ expenses, initialVisible = 5 }) => { // Initialize visible count using prop for better reusability
    const [selectedExpense, setSelectedExpense] = useState(null);
    const [showModal, setShowModal] = useState(false);

    // Controls how many expenses are visible (initially 5)
    const [visibleCount, setVisibleCount] = useState(initialVisible);

    // Reset pagination when expenses OR initialVisible changes
    useEffect(() => {
        setVisibleCount(initialVisible);
    }, [expenses, initialVisible]);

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

    // Increases visible items in increments of initialVisible.
    // Math.min ensures we never exceed total expense length.
    const handleLoadMore = () => {
        setVisibleCount((prev) =>
            Math.min(prev + initialVisible, expenses.length)
        );
    };

    // Resets the list back to its initial visible state
    const handleSeeFewer = () => {
    setVisibleCount(initialVisible);
    };

    return (
        <>
            <div className="list-group list-group-flush">
                {expenses.slice(0, visibleCount).map((expense) => (
                    <ExpenseItem 
                        key={expense.id} 
                        expense={expense} 
                        onViewClick={handleViewClick} 
                    />
                ))}
            </div>
            {/* Load More / See Fewer Controls */}
            <div className="text-center mt-3">

                {/* Show Load More if more expenses are remaining */}
                {visibleCount < expenses.length && (
                    <button
                        className="btn btn-outline-primary px-4 me-2"
                        onClick={handleLoadMore}
                    >
                        Load More
                    </button>
                )}

                {/* Show See Fewer if more than initialVisible  are visible */}
                {visibleCount > initialVisible && (
                    <button
                        className="btn btn-outline-secondary px-4"
                        onClick={handleSeeFewer}
                    >
                        See Fewer
                    </button>
                )}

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