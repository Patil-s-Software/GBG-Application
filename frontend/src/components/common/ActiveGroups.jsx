import React from 'react';
import { useNavigate } from 'react-router-dom';

const ActiveGroups = ({ groups }) => {
    const navigate = useNavigate();

    if (!groups || groups.length === 0) {
        return (
            <div className="text-center py-5 border rounded bg-light">
                <p className="text-muted mb-2">You don't have any groups yet.</p>
                <button 
                    className="btn btn-sm btn-primary"
                    onClick={() => navigate('/groups/create')}
                >
                    + Create Group
                </button>
            </div>
        );
    }

    return (
        <div className="row g-3">
            {groups.map((group) => (
                <div key={group.id} className="col-md-6">
                    <div 
                        className="card h-100 shadow-sm border hover-shadow transition-all" 
                        style={{ cursor: 'pointer' }}
                        onClick={() => navigate(`/groups/${group.id}`)}
                    >
                        <div className="card-body">
                            <div className="d-flex justify-content-between align-items-start mb-2">
                                <h6 className="card-title fw-bold text-truncate mb-0" style={{ maxWidth: '70%' }}>
                                    {group.name}
                                </h6>
                                <span className="badge bg-light text-secondary border">
                                    {group.currency}
                                </span>
                            </div>
                            
                            <p className="card-text text-muted small mb-3 text-truncate">
                                {group.description || "No description"}
                            </p>

                            <div className="d-flex justify-content-between align-items-center pt-2 border-top">
                                <small className="text-muted">
                                    <i className="bi bi-people-fill me-1"></i>
                                    {group.memberCount} members
                                </small>
                                
                                {/* Dynamic Balance Badge */}
                                {group.userBalance === 0 ? (
                                    <span className="badge bg-secondary-subtle text-secondary-emphasis">Settled</span>
                                ) : group.userBalance > 0 ? (
                                    <span className="badge bg-success-subtle text-success">
                                        You get ₹{group.userBalance}
                                    </span>
                                ) : (
                                    <span className="badge bg-danger-subtle text-danger">
                                        You owe ₹{Math.abs(group.userBalance)}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            ))}
            
            {/* Quick Add Button Card */}
            <div className="col-md-6">
                <div 
                    className="card h-100 border-dashed d-flex align-items-center justify-content-center bg-light text-muted"
                    style={{ borderStyle: 'dashed', cursor: 'pointer', minHeight: '140px' }}
                    onClick={() => navigate('/groups/create')}
                >
                    <div className="text-center">
                        <i className="bi bi-plus-circle fs-3 mb-2 d-block"></i>
                        <span>Create New Group</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ActiveGroups;