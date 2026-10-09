import React from 'react';
import { useNavigate } from 'react-router-dom';

// Helper to map backend GroupCategories to UI Icons
const getGroupIcon = (category) => {
    // Safely uppercase to handle any casing from backend
    const cat = category ? category.toUpperCase() : 'OTHER';
    
    switch (cat) {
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
                <div key={group.groupId} className="col-md-6 col-lg-4">
                    <div 
                        className="card h-100 shadow-sm border hover-shadow transition-all" 
                        style={{ cursor: 'pointer' }}
                        onClick={() => navigate(`/groups/${group.id}`)}
                    >
                        <div className="card-body d-flex flex-column">
                            
                            {/* TOP: Group Name & Category */}
                            <div className="d-flex justify-content-between align-items-start mb-4">
                                <h5 className="card-title fw-bold text-truncate mb-0" style={{ maxWidth: '65%' }}>
                                    {group.name}
                                </h5>
                                
                                <span className="badge bg-light text-secondary border d-flex align-items-center gap-1" style={{ fontSize: '0.75rem' }}>
                                    <i className={getGroupIcon(group.category)}></i>
                                    {group.category ? group.category.replace(/_/g, ' ') : 'GROUP'}
                                </span>
                            </div>
                            
                            {/* BOTTOM: Member Count & 30-Day Spend */}
                            <div className="mt-auto d-flex justify-content-between align-items-end pt-3 border-top">
                                <div className="text-muted small fw-medium">
                                    <i className="bi bi-people-fill me-1"></i> 
                                    {/* Fallback to 1 if backend hasn't implemented it yet */}
                                    {group.memberCount || 1} Members
                                </div>
                                
                                <div className="text-end">
                                    <small className="text-muted d-block text-uppercase fw-bold mb-1" style={{ fontSize: '0.65rem', letterSpacing: '0.5px' }}>
                                        Last 30 Days
                                    </small>
                                    <span className="fw-bold text-body-emphasis" style={{ fontSize: '1.1rem' }}>
                                        ₹{group.totalSpent ? group.totalSpent.toLocaleString('en-IN', { minimumFractionDigits: 2 }) : "0.00"}
                                    </span>
                                </div>
                            </div>

                        </div>
                    </div>
                </div>
            ))}
            
            {/* Create New Group Card */}
            <div className="col-md-6 col-lg-4">
                <div 
                    className="card h-100 d-flex align-items-center justify-content-center bg-body-tertiary text-body-secondary border"
                    style={{ borderStyle: 'dashed', cursor: 'pointer', minHeight: '130px' }}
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