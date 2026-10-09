import React, { useEffect, useState } from 'react';
import Modal from './Modal';
import GlassCard from './Modal/GlassCard';
import { getExpenseDetails } from '../../services/expenseService';
import { useAuth } from '../../context/AuthContext'; // Import Auth Context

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
    const { user } = useAuth(); // Get the logged-in user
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
                                    {/* Safeguard for Date format */}
                                    {new Date(Array.isArray(expense.time) ? new Date(expense.time[0], expense.time[1]-1, expense.time[2], expense.time[3], expense.time[4]) : expense.time || expense.createdAt).toLocaleString('en-IN', { 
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
                                    <i className="bi bi-wallet2 text-success fs-5"></i>
                                    <span className="fw-bold fs-6">
                                        {user?.id === expense.payerId ? 'You' : expense.payerName} paid ₹{Number(expense.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                    </span>
                                </div>
                            </div>

                            {/* The Math: Who Owes What */}
                            <div>
                                <small className="text-uppercase fw-bold text-muted d-block mb-2">Who owes what</small>
                                <div className="d-flex flex-column gap-2">
                                    {(expense.splits || []).map((split, idx) => {
                                        
                                        // Logical Checks
                                        const isPayer = split.userId === expense.payerId;
                                        const isMe = user?.id === split.userId;
                                        const isPayerMe = user?.id === expense.payerId;
                                        const payerFirstName = (expense.payerName || 'Someone').split(' ')[0];
                                        const splitFirstName = (split.userName || 'User').split(' ')[0];

                                        // Determine Subtext and Text Color
                                        let oweText = "";
                                        let amountClass = "";

                                        if (isPayer) {
                                            oweText = `Paid for their own share`;
                                            amountClass = "text-muted"; // Gray out the payer's own share since it's not a debt
                                        } else {
                                            oweText = `Owes ${isPayerMe ? 'you' : payerFirstName}`;
                                            amountClass = isMe ? "text-danger" : "text-warning-emphasis"; // Highlight debts
                                        }

                                        return (
                                            <div key={idx} className="d-flex justify-content-between align-items-center p-2 rounded bg-body-tertiary">
                                                <div className="d-flex align-items-center gap-3">
                                                    <div className="rounded-circle bg-secondary text-white d-flex align-items-center justify-content-center flex-shrink-0" style={{ width: '32px', height: '32px', fontSize: '12px' }}>
                                                        {split.userName ? split.userName[0].toUpperCase() : 'U'}
                                                    </div>
                                                    <div className="d-flex flex-column">
                                                        <span className="fw-bold text-body-emphasis" style={{ fontSize: '0.9rem' }}>
                                                            {isMe ? 'You' : splitFirstName}
                                                        </span>
                                                        <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                                                            {oweText}
                                                        </span>
                                                    </div>
                                                </div>
                                                <span className={`fw-bold ${amountClass}`}>
                                                    ₹{Number(split.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                                </span>
                                            </div>
                                        );
                                    })}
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