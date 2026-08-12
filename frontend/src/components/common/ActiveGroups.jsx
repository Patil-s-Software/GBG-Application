import React from 'react';
import { useNavigate } from 'react-router-dom';

// --- NEW: Helper to map backend GroupCategories to UI Icons ---
const getGroupIcon = (category) => {
    switch (category) {
        case 'FLATMATES': return 'bi-house-door-fill text-primary';
        case 'HOSTEL_AND_PG': return 'bi-building text-info';
        case 'TRIP': return 'bi-airplane-fill text-success';
        case 'COLLEAGUES': return 'bi-briefcase-fill text-secondary';
        case 'SPORTS_AND_CLUBS': return 'bi-trophy-fill text-warning';
        case 'FESTIVAL': return 'bi-stars text-danger';
        case 'COUPLE': return 'bi-heart-fill text-danger';
        default: return 'bi-people-fill text-muted';
    }
};

const ActiveGroups = ({ groups, onCreateGroup }) => {
    const navigate = useNavigate();

    if (!groups || groups.length === 0) {
        return (
            <div className="text-center py-5 border rounded bg-body-tertiary animate-fade-in">
                <p className="text-body-secondary mb-3">You don't have any groups yet.</p>
                <button className="btn btn-sm btn-primary" onClick={onCreateGroup}>
                    <i className="bi bi-plus-lg me-1"></i> Create Group
                </button>
            </div>
        );
    }

    return (
        <div className="row g-3">
            {groups.map((group) => (
                <div key={group.id} className="col-md-6 col-lg-4">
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
                                {/* --- UPDATED: Beautiful Enum Rendering --- */}
                                <span className="badge bg-light text-secondary border d-flex align-items-center gap-1">
                                    <i className={getGroupIcon(group.category)}></i>
                                    {group.category?.replace(/_/g, ' ')}
                                </span>
                            </div>
                            
                            <p className="card-text text-muted small mb-3 text-truncate">
                                {group.description || "No description"}
                            </p>

                            <div className="d-flex justify-content-between align-items-center pt-2 border-top">
                                <small className="text-muted">
                                    <i className="bi bi-people-fill me-1"></i> {group.memberCount} members
                                </small>
                                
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
            
            <div className="col-md-6 col-lg-4">
                <div 
                    className="card h-100 d-flex align-items-center justify-content-center bg-body-tertiary text-body-secondary border"
                    style={{ borderStyle: 'dashed', cursor: 'pointer', minHeight: '140px' }}
                    onClick={onCreateGroup}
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