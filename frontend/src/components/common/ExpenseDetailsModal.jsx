// src/components/common/ExpenseDetailsModal.jsx
import React, { useEffect, useState } from 'react';
import Modal from './Modal';
import GlassCard from './Modal/GlassCard';
import { getExpenseDetails } from '../../services/expenseService';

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

const ExpenseDetailsModal = ({ isOpen, onClose, expenseId }) => {
    const [expense, setExpense] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (isOpen && expenseId) {
            setLoading(true);
            setError(null);
            getExpenseDetails(expenseId)
                .then(data => setExpense(data))
                .catch(err => setError("Failed to load expense details."))
                .finally(() => setLoading(false));
        } else {
            setExpense(null);
        }
    }, [isOpen, expenseId]);

    if (!isOpen) return null;

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Expense Details">
            <GlassCard padding="p-0 overflow-hidden">
                {loading ? (
                    <div className="text-center py-5">
                        <div className="spinner-border text-primary" role="status"></div>
                    </div>
                ) : error ? (
                    <div className="text-center py-5 text-danger">{error}</div>
                ) : expense ? (
                    <div>
                        {/* Header Section (The "Receipt" Top) */}
                        <div className="bg-body-tertiary p-4 text-center border-bottom">
                            <div className="rounded-circle bg-white border shadow-sm d-flex align-items-center justify-content-center mx-auto mb-3" style={{ width: '60px', height: '60px' }}>
                                <i className={`bi fs-3 ${getMainCategoryIcon(expense.mainCategory)}`}></i>
                            </div>
                            <h4 className="fw-bold mb-1">{expense.description}</h4>
                            <h2 className="fw-bold text-body-emphasis mb-2">
                                ₹{Number(expense.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                            </h2>
                            <span className="badge bg-secondary-subtle text-secondary-emphasis rounded-pill">
                                {expense.subCategory?.replace(/_/g, ' ') || 'Misc'}
                            </span>
                        </div>

                        {/* Details Section */}
                        <div className="p-4">
                            <div className="d-flex justify-content-between mb-3 pb-3 border-bottom text-muted small">
                                <div>
                                    <i className="bi bi-calendar-event me-1"></i>
                                    {new Date(expense.time || expense.createdAt).toLocaleString('en-IN', { 
                                        day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' 
                                    })}
                                </div>
                                <div>
                                    Added by <span className="fw-bold">{expense.creatorName || expense.payerName}</span>
                                </div>
                            </div>

                            {/* Optional Receipt Notes */}
                            {expense.receiptItems && (
                                <div className="mb-4 bg-light p-3 rounded border border-dashed">
                                    <small className="text-uppercase fw-bold text-muted d-block mb-1">Receipt Notes</small>
                                    <span className="text-body-secondary">{expense.receiptItems}</span>
                                </div>
                            )}

                            {/* The Math: Who Paid */}
                            <div className="mb-3">
                                <div className="d-flex align-items-center gap-2 mb-2">
                                    <i className="bi bi-wallet2 text-success"></i>
                                    <span className="fw-bold">{expense.payerName} paid ₹{Number(expense.amount).toLocaleString('en-IN')}</span>
                                </div>
                            </div>

                            {/* The Math: Who Owes What */}
                            <div>
                                <small className="text-uppercase fw-bold text-muted d-block mb-2">Split Breakdown</small>
                                <div className="d-flex flex-column gap-2">
                                    {(expense.splits || []).map((split, idx) => (
                                        <div key={idx} className="d-flex justify-content-between align-items-center p-2 rounded bg-body-tertiary">
                                            <div className="d-flex align-items-center gap-2">
                                                <div className="rounded-circle bg-secondary text-white d-flex align-items-center justify-content-center" style={{ width: '24px', height: '24px', fontSize: '10px' }}>
                                                    {split.userName ? split.userName[0].toUpperCase() : 'U'}
                                                </div>
                                                <span className="fw-medium text-body">{split.userName || split.email}</span>
                                            </div>
                                            <span className="fw-bold text-body-emphasis">
                                                ₹{Number(split.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                ) : null}
            </GlassCard>
        </Modal>
    );
};

export default ExpenseDetailsModal;