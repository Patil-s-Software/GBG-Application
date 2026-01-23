import React from 'react';

const GroupBalances = ({ balances }) => {
    if (!balances || balances.length === 0) {
        return <div className="text-center py-5 text-muted">Everyone is settled up!</div>;
    }

    return (
        <div className="card shadow-sm border-0 bg-body-tertiary">
            <div className="card-body">
                <h6 className="card-title fw-bold mb-3 text-secondary text-uppercase small">Debt Summary</h6>
                
                <ul className="list-group list-group-flush bg-transparent">
                    {balances.map((item, index) => (
                        <li key={index} className="list-group-item bg-transparent d-flex align-items-center gap-2 px-0">
                            {/* Avatar Circles (Visual Touch) */}
                            <div className="d-flex align-items-center">
                                <div className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center small" style={{ width: '30px', height: '30px' }}>
                                    {item.from.charAt(0)}
                                </div>
                                <i className="bi bi-arrow-right mx-2 text-muted"></i>
                                <div className="rounded-circle bg-success text-white d-flex align-items-center justify-content-center small" style={{ width: '30px', height: '30px' }}>
                                    {item.to.charAt(0)}
                                </div>
                            </div>
                            
                            {/* Text */}
                            <div className="ms-2">
                                <span className="fw-bold text-body">{item.from}</span>
                                <span className="text-muted mx-1">owes</span>
                                <span className="fw-bold text-body">{item.to}</span>
                                <span className="fw-bold text-danger ms-2">₹{item.amount}</span>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
};

export default GroupBalances;