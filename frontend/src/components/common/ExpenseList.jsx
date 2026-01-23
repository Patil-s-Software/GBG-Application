import React from 'react';

const ExpenseList = ({ expenses }) => {
    if (!expenses || expenses.length === 0) {
        return <div className="text-center py-5 text-muted">No expenses yet. Add one!</div>;
    }

    // Helper to format date (e.g., "Jan 22")
    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return {
            day: date.getDate(),
            month: date.toLocaleString('default', { month: 'short' })
        };
    };

    // Category converter to icon
    const getCategoryIcon = (categoryName) => {
    switch (categoryName) {
        case 'Food': return '🍔';
        case 'Travel': return '🚕';
        case 'Entertainment': return '🎬';
        case 'Shopping': return '🛍️';
        case 'Rent': return '🏠';
        default: return '📄';
    }
};

    return (
        <div className="list-group list-group-flush">
            {expenses.map((expense) => {
                const { day, month } = formatDate(expense.date);
                
                return (
                    <div key={expense.id} className="list-group-item px-0 py-3 d-flex align-items-center bg-transparent">
                        {/* Date Box */}
                        <div className="text-center me-3 text-muted" style={{ minWidth: '45px' }}>
                            <div className="small text-uppercase" style={{ fontSize: '0.7rem' }}>{month}</div>
                            <div className="h5 mb-0 fw-bold">{day}</div>
                        </div>

                        {/* Icon */}
                        <div className="me-3 d-none d-sm-flex align-items-center justify-content-center bg-body-tertiary rounded-circle" style={{ width: '40px', height: '40px' }}>
                            <i className="bi bi-receipt text-secondary"></i>
                        </div>

                        {/* Details */}
                        <div className="flex-grow-1">
                            <div className="d-flex align-items-center gap-2">
                                <h6 className="mb-0 fw-bold">{expense.description}</h6>
                                {/* Small Category Badge */}
                                <span className="badge bg-light text-secondary border fw-normal" style={{ fontSize: '0.65rem' }}>
                                    {expense.category}
                                </span>
                            </div>
                            <small className="text-muted">
                                <span className="fw-medium text-primary">{expense.payerName}</span> paid ₹{expense.amount}
                            </small>
                        </div>
                        {/* Action (Optional) */}
                        <div className="text-end">
                            <small className="d-block text-muted">lent</small>
                            <span className="fw-bold text-success">
                                {/* Logic for "you borrowed/lent" would go here in Sprint 3 */}
                                View
                            </span>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export default ExpenseList;