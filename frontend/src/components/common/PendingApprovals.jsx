import React, { useEffect, useState } from 'react';
// Make sure this path matches your api service
import api from '../../services/api'; 

const PendingApprovals = ({ onRefresh }) => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchPending = async () => {
        try {
            // Adjust endpoint if your axios instance setup is different
            const res = await api.get('/api/settle/pending');
            setRequests(res.data);
        } catch (err) {
            console.error("Failed to fetch pending approvals", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPending();
    }, []);

    const handleAction = async (id, action) => {
        try {
            // action = 'approve' or 'reject'
            await api.post(`/api/settle/${action}/${id}`);
            
            // 1. Remove from UI immediately
            setRequests(prev => prev.filter(req => req.id !== id));
            
            // 2. Refresh the main Dashboard (to update balance stats)
            if (action === 'approve' && onRefresh) onRefresh(true);

        } catch (err) {
            const apiMessage =
                err?.response?.data?.message || "Failed to send request. Please try again.";
            alert(apiMessage);
        }
    };

    if (loading || requests.length === 0) return null;

    return (
        <div className="card border-0 shadow-sm mb-4 bg-warning-subtle animate-fade-in">
            <div className="card-body">
                <h6 className="fw-bold mb-3 text-warning-emphasis">
                    <i className="bi bi-hourglass-split me-2"></i> Pending Approvals
                </h6>
                
                <div className="d-flex flex-column gap-3">
                    {requests.map((req) => (
                        <div key={req.id} className="bg-body p-3 rounded shadow-sm d-flex justify-content-between align-items-center">
                            <div>
                                <div className="fw-bold text-body">
                                    {req.payer.fullName} <span className="fw-normal">claims they paid</span> <span className="text-success fw-bold">₹{req.amount}</span>
                                </div>
                                <div className="small text-muted">
                                    {req.referenceId || "No note provided"} • {new Date(req.createdAt).toLocaleDateString()}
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