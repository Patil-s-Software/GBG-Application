// src/features/dashboard/components/SettlementList.jsx
import React from 'react';

const SettlementList = ({ debts }) => {
    if (!debts || debts.length === 0) return null; // Don't show if no debts

    return (
        <div className="card shadow-sm mb-4">
            <div className="card-header bg-body border-0 pt-3">
                <h5 className="card-title fw-bold text-danger">Pending Settlements</h5>
            </div>
            <div className="list-group list-group-flush">
                {debts.map((debt) => (
                    <div key={debt.userId} className="list-group-item d-flex justify-content-between align-items-center py-3">
                        <div className="d-flex align-items-center gap-3">
                            {/* Avatar Circle */}
                            <div className="rounded-circle bg-secondary text-white d-flex align-items-center justify-content-center" 
                                 style={{ width: '40px', height: '40px' }}>
                                {debt.name.charAt(0)}
                            </div>
                            <div>
                                <p className="mb-0 fw-medium">{debt.name}</p>
                                <small className="text-danger">You owe ₹{debt.amount}</small>
                            </div>
                        </div>
                        <button className="btn btn-outline-success btn-sm px-3 rounded-pill">
                            Settle Up
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default SettlementList;