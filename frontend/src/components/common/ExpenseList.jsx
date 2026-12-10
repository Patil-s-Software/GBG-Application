import React from 'react';

const getMainCategoryIcon = (category) => {
    switch (category) {
        case 'FOOD_AND_BEVERAGES': return 'bi-cup-hot-fill text-warning';
        case 'HOUSING': return 'bi-house-door-fill text-primary';
        case 'TRANSPORTATION': return 'bi-car-front-fill text-success';
        case 'LIFESTYLE_AND_ENTERTAINMENT': return 'bi-controller text-info';
        case 'HEALTH_AND_MEDICAL': return 'bi-heart-pulse-fill text-danger';
        default: return 'bi-receipt text-secondary';
    }
};

const ExpenseList = ({ expenses, onLoadMore, hasMore, loading, onEdit, onDelete, onView }) => {
    
    if (!Array.isArray(expenses) || expenses.length === 0) {
        return (
            <div className="text-center py-5 bg-body-tertiary rounded border border-dashed animate-fade-in">
                {loading ? (
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                ) : (
                    <>
                        <i className="bi bi-receipt fs-1 text-muted opacity-50 mb-3 d-block"></i>
                        <h6 className="fw-bold text-body-secondary">No expenses yet</h6>
                        <p className="text-muted small">Add an expense to start tracking this group's spending.</p>
                    </>
                )}
            </div>
        );
    }

    return (
        <>
            <div className="list-group list-group-flush shadow-sm rounded border bg-white animate-fade-in mb-3">
                {expenses.map((expense) => (
                    <div 
                        key={expense.id} 
                        className="list-group-item p-3 d-flex justify-content-between align-items-center hover-shadow transition-all"
                        onClick={() => onView && onView(expense.id)}
                        style={{ cursor: 'pointer' }} 
                    >
                        
                        {/* --- LEFT SIDE: Icon and Details --- */}
                        <div className="d-flex align-items-center gap-3">
                            <div className="rounded-circle bg-light border d-flex align-items-center justify-content-center flex-shrink-0" style={{ width: '48px', height: '48px' }}>
                                <i className={`bi fs-5 ${getMainCategoryIcon(expense.mainCategory)}`}></i>
                            </div>
                            <div>
                                <h6 className="mb-1 fw-bold text-body-emphasis">{expense.description}</h6>
                                <div className="d-flex align-items-center gap-2 flex-wrap">
                                    <span className="badge bg-secondary-subtle text-secondary-emphasis rounded-pill fw-normal" style={{ fontSize: '0.7rem' }}>
                                        {expense.subCategory?.replace(/_/g, ' ') || 'Misc'}
                                    </span>
                                    <small className="text-muted" style={{ fontSize: '0.75rem' }}>
                                        Paid by <span className="fw-medium text-body">{expense.payerName || 'Someone'}</span>
                                    </small>
                                </div>
                            </div>
                        </div>

                        {/* --- RIGHT SIDE: Amount, Date, and Actions --- */}
                        <div className="d-flex align-items-center gap-3">
                            
                            {/* Amount and Date */}
                            <div className="text-end flex-shrink-0">
                                <div className="fw-bold text-body-emphasis mb-1" style={{ fontSize: '1.1rem' }}>
                                    ₹{Number(expense.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                </div>
                                <small className="text-muted" style={{ fontSize: '0.75rem' }}>
                                    {new Date(expense.time || expense.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                                </small>
                            </div>
                            
                            {/* Action Buttons */}
                            <div className="d-flex flex-column gap-1 border-start ps-3 ms-1">
                                <button 
                                    className="btn btn-sm btn-light text-primary p-1 border-0 rounded" 
                                    onClick={(e) => {
                                        e.stopPropagation(); 
                                        onEdit && onEdit(expense);
                                    }}
                                    title="Edit Expense"
                                >
                                    <i className="bi bi-pencil-square"></i>
                                </button>
                                <button 
                                    className="btn btn-sm btn-light text-danger p-1 border-0 rounded" 
                                    onClick={(e) => {
                                        e.stopPropagation(); 
                                        onDelete && onDelete(expense.id);
                                    }}
                                    title="Delete Expense"
                                >
                                    <i className="bi bi-trash"></i>
                                </button>
                            </div>

                        </div>
                    </div>
                ))}
            </div>

            {/* Load More Button */}
            {hasMore && (
                <div className="text-center mb-4">
                    <button 
                        className="btn btn-outline-primary btn-sm rounded-pill px-4 fw-medium"
                        onClick={onLoadMore}
                        disabled={loading}
                    >
                        {loading ? (
                            <><span className="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>Loading...</>
                        ) : (
                            'Load More'
                        )}
                    </button>
                </div>
            )}
        </>
    );
};

export default ExpenseList;