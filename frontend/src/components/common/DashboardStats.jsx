// src/features/dashboard/components/DashboardStats.jsx
import React from 'react';

const DashboardStats = ({ balance }) => {
    // Default to 0 if data hasn't loaded yet
    const { net = 0, totalOwed = 0, totalOwe = 0 } = balance || {};

    return (
        <div className="row g-3 mb-4">
            {/* 1. Net Balance */}
            <div className="col-md-4">
                <div className={`card shadow-sm border-0 h-100 ${net >= 0 ? 'bg-success-subtle' : 'bg-danger-subtle'}`}>
                    <div className="card-body">
                        <h6 className="card-subtitle mb-2 text-body-secondary">Net Balance</h6>
                        <h3 className={`card-title fw-bold ${net >= 0 ? 'text-success' : 'text-danger'}`}>
                            {net >= 0 ? '+' : ''}₹{Math.abs(net).toLocaleString()}
                        </h3>
                    </div>
                </div>
            </div>

            {/* 2. You are Owed (Green) */}
            <div className="col-md-4">
                <div className="card shadow-sm h-100 border-start border-4 border-success">
                    <div className="card-body">
                        <h6 className="card-subtitle mb-2 text-muted">You are owed</h6>
                        <h4 className="card-title text-success fw-bold">₹{totalOwed.toLocaleString()}</h4>
                    </div>
                </div>
            </div>

            {/* 3. You Owe (Red) */}
            <div className="col-md-4">
                <div className="card shadow-sm h-100 border-start border-4 border-danger">
                    <div className="card-body">
                        <h6 className="card-subtitle mb-2 text-muted">You owe</h6>
                        <h4 className="card-title text-danger fw-bold">₹{totalOwe.toLocaleString()}</h4>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DashboardStats;