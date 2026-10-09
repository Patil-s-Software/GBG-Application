import React, { useEffect, useState } from 'react';
import api from '../../services/api';

const PendingApprovals = ({ onRefresh }) => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchPending = async () => {
        try {
            setError(null);
            const res = await api.get('/api/settlements/pending');
            setRequests(Array.isArray(res.data) ? res.data : []);
        } catch (err) {
            console.error("Failed to fetch pending approvals", err);
            setError("Unable to load pending approvals. Please refresh.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPending();
    }, []);

    const handleAction = async (id, action) => {
        try {
            setError(null);

            await api.post(`/api/settlements/${action}/${id}`);

            // Remove immediately
            setRequests(prev => prev.filter(req => req.id !== id));

            // Refresh dashboard
            if (action === 'approve' && onRefresh) onRefresh(true);

        } catch (err) {
            const apiMessage =
                err?.response?.data?.message || "Failed to process request. Please try again.";
            setError(apiMessage);

            // Optional: auto-hide after 4 sec
            setTimeout(() => setError(null), 4000);
        }
    };

    if (loading || requests.length === 0) return null;

    return (
        <div className="card border-0 shadow-sm mb-4 bg-warning-subtle animate-fade-in">
            <div className="card-body">

                {/* ✅ ERROR MESSAGE */}
                {error && (
                    <div className="alert alert-danger py-2 mb-3 d-flex justify-content-between align-items-center">
                        <span>{error}</span>
                        <button
                            className="btn-close"
                            onClick={() => setError(null)}
                        ></button>
                    </div>
                )}

                <h6 className="fw-bold mb-3 text-warning-emphasis">
                    <i className="bi bi-hourglass-split me-2"></i> Pending Approvals
                </h6>

                <div className="d-flex flex-column gap-3">
                    {requests.map((req) => (
                        <div
                            key={req.id}
                            className="bg-body p-3 rounded shadow-sm d-flex justify-content-between align-items-center"
                        >
                            <div>
                                <div className="fw-bold text-body">
                                    {req.payerName || req.payerEmail || 'A user'}{" "}
                                    <span className="fw-normal">sent a payment request to {req.receiverName || req.receiverEmail || 'you'} for</span>{" "}
                                    <span className="text-success fw-bold">₹{req.amount}</span>
                                </div>
                                <div className="small text-muted">
                                    {req.payerEmail ? `${req.payerEmail} • ` : ''}
                                    {req.time ? new Date(req.time).toLocaleDateString() : 'Date unavailable'}
                                </div>
                            </div>

                            <div className="d-flex gap-2">
                                <button
                                    className="btn btn-outline-danger btn-sm"
                                    onClick={() => handleAction(req.id, 'reject')}
                                >
                                    Reject
                                </button>
                                <button
                                    className="btn btn-success btn-sm"
                                    onClick={() => handleAction(req.id, 'approve')}
                                >
                                    Confirm
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default PendingApprovals;