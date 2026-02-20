import React, { useState } from 'react';
import { Badge } from 'react-bootstrap';
import SettleUpModal from './SettleUpModal';

const SettlementList = ({ debts, onRefresh }) => {
    const [selectedFriend, setSelectedFriend] = useState(null);
    const [showModal, setShowModal] = useState(false);

    if (!debts || debts.length === 0) return (
        <div className="text-center text-muted py-4 mb-4 bg-body rounded border border-dashed">
            <small>You are all settled up! 🎉</small>
        </div>
    );

    // Separate "I owe" (Red) from "They owe" (Green)
    const iOwe = debts.filter(d => d.type === 'OWE');
    const theyOwe = debts.filter(d => d.type === 'OWED');

    const handleSettleClick = (debt) => {
        setSelectedFriend(debt);
        setShowModal(true);
    };

    return (
        <>
            <div className="card border-0 shadow-sm mb-4">
                <div className="card-header bg-secondary-body fw-bold border-0 pt-3">
                    <i className="bi bi-wallet2 me-2 text-primary"></i> My Debts & Credits
                </div>
                <div className="list-group list-group-flush">
                    {/* 1. PEOPLE I OWE (Red) */}
                    {iOwe.map((debt) => (
                        <div key={debt.userId} className="list-group-item d-flex justify-content-between align-items-center py-3">
                            <div className="d-flex align-items-center gap-3">
                                <div className="rounded-circle bg-danger-subtle text-danger d-flex align-items-center justify-content-center fw-bold" 
                                     style={{ width: '40px', height: '40px' }}>
                                    {debt.name.charAt(0)}
                                </div>
                                <div>
                                    <h6 className="mb-0">{debt.name}</h6>
                                    <small className="text-danger fw-medium">you owe ₹{debt.amount}</small>
                                </div>
                            </div>
                            <button 
                                className="btn btn-outline-danger btn-sm px-3 rounded-pill"
                                onClick={() => handleSettleClick(debt)}
                            >
                                Pay
                            </button>
                        </div>
                    ))}

                    {/* 2. PEOPLE WHO OWE ME (Green) */}
                    {theyOwe.map((debt) => (
                        <div key={debt.userId} className="list-group-item d-flex justify-content-between align-items-center py-3">
                            <div className="d-flex align-items-center gap-3">
                                <div className="rounded-circle bg-success-subtle text-success d-flex align-items-center justify-content-center fw-bold" 
                                     style={{ width: '40px', height: '40px' }}>
                                    {debt.name.charAt(0)}
                                </div>
                                <div>
                                    <h6 className="mb-0">{debt.name}</h6>
                                    <small className="text-success fw-medium">owes you ₹{debt.amount}</small>
                                </div>
                            </div>
                            <Badge bg="success-subtle" text="success" className="rounded-pill border border-success-subtle">
                                Waiting
                            </Badge>
                        </div>
                    ))}
                </div>
            </div>

            {/* The Modal for "I Paid" */}
            <SettleUpModal
                show={showModal} 
                onHide={() => setShowModal(false)}
                friend={selectedFriend}
                onSuccess={() => {
                    // Refresh dashboard after initiating payment
                    if(onRefresh) onRefresh(true);
                }}
            />
        </>
    );
};

export default SettlementList;