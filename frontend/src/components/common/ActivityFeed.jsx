import React from 'react';

const formatTimeAgo = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);

    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`; 
    
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); 
};

// --- UPDATED: Maps perfectly to the new backend History.ReferenceType ---
const getActivityVisuals = (type, action, status) => {
    if (type === 'GROUP') {
        return {
            icon: 'bi-people',
            bgClass: 'bg-info-subtle',
            textClass: 'text-info-emphasis',
            title: action === 'CREATED' ? 'Group Created' : 'Group Updated'
        };
    }

    if (type === 'EXPENSE') {
        switch (action) {
            case 'DELETED':
                return { 
                    icon: 'bi-trash', 
                    bgClass: 'bg-secondary-subtle', 
                    textClass: 'text-secondary', 
                    title: 'Expense Deleted' 
                };
            case 'UPDATED':
                return { 
                    icon: 'bi-pencil-square', 
                    bgClass: 'bg-warning-subtle', 
                    textClass: 'text-warning-emphasis', 
                    title: 'Expense Updated' 
                };
            case 'CREATED':
            default:
                return { 
                    icon: 'bi-receipt', 
                    bgClass: 'bg-primary-subtle', 
                    textClass: 'text-primary', 
                    title: 'New Expense' 
                };
        }
    }

    if (type === 'SETTLEMENT') {
        switch (status) {
            case 'PENDING':
                return { 
                    icon: 'bi-hourglass-split', 
                    bgClass: 'bg-warning-subtle', 
                    textClass: 'text-warning-emphasis', 
                    title: 'Settlement Pending' 
                };
            case 'REJECTED':
                return { 
                    icon: 'bi-x-circle-fill', 
                    bgClass: 'bg-danger-subtle', 
                    textClass: 'text-danger', 
                    title: 'Settlement Rejected' 
                };
            case 'APPROVED':
            default:
                return { 
                    icon: 'bi-check-circle-fill', 
                    bgClass: 'bg-success-subtle', 
                    textClass: 'text-success', 
                    title: 'Settled Up' 
                };
        }
    }
    
    return { 
        icon: 'bi-info-circle', 
        bgClass: 'bg-secondary-subtle', 
        textClass: 'text-secondary', 
        title: 'Activity' 
    };
};

const ActivityFeed = ({ activities }) => {
    return (
        <div className="card border-0 shadow-sm h-100 animate-fade-in">
            <div className="card-header bg-body border-bottom-0 pt-4 pb-0">
                <h5 className="fw-bold mb-0">
                    <i className="bi bi-activity me-2 text-primary"></i> 
                    Recent Activity
                </h5>
            </div>
            
            <div className="card-body">
                {!activities?.length ? (
                    <div className="text-center text-muted py-5">
                        <i className="bi bi-inbox fs-1 mb-2 d-block opacity-50"></i>
                        <p className="mb-0">No recent activity.</p>
                    </div>
                ) : (
                    <div className="timeline position-relative">
                        <div className="position-absolute h-100 border-start" style={{ left: '1.25rem', top: '1rem', zIndex: 0, borderColor: '#e9ecef' }}></div>

                        {activities.map((activity, index) => {
                            // Passing activity.action to handle CREATED vs DELETED
                            const visual = getActivityVisuals(activity.type, activity.action, activity.status);
                            const isLast = index === activities.length - 1;

                            return (
                                <div key={activity.id} className={`d-flex align-items-start position-relative ${!isLast ? 'mb-4' : ''}`} style={{ zIndex: 1 }}>
                                    
                                    <div className={`rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 ${visual.bgClass} ${visual.textClass}`} 
                                         style={{ width: '40px', height: '40px', border: '4px solid white' }}>
                                        <i className={`bi ${visual.icon} fs-5`}></i>
                                    </div>

                                    <div className="ms-3 flex-grow-1 pt-1">
                                        <div className="d-flex justify-content-between align-items-start mb-1">
                                            <div>
                                                <span className="fw-bold text-body d-block" style={{ fontSize: '0.9rem' }}>
                                                    {visual.title}
                                                </span>
                                                <span className="badge bg-light text-secondary border mt-1">
                                                    {activity.groupName}
                                                </span>
                                            </div>
                                            
                                            <div className="text-end">
                                                {/* Only show amount if it's greater than 0 (e.g., ignore Group Creations) */}
                                                {activity.amount > 0 && (
                                                    <span className={`d-block fw-bold mb-1 ${activity.action === 'DELETED' ? 'text-decoration-line-through text-muted' : 'text-body'}`}>
                                                        ₹{activity.amount}
                                                    </span>
                                                )}
                                                <small className="text-muted fw-medium text-nowrap" style={{ fontSize: '0.75rem' }}>
                                                    {formatTimeAgo(activity.timestamp)}
                                                </small>
                                            </div>
                                        </div>
                                        <p className="mb-0 text-body-secondary mt-2" style={{ fontSize: '0.85rem', lineHeight: '1.4' }}>
                                            {activity.description}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            {activities?.length > 0 && (
                <div className="card-footer bg-body border-0 text-center pb-4 pt-2">
                    <a href="/activity" className="text-decoration-none fw-medium text-primary">
                        View all activity <i className="bi bi-arrow-right ms-1"></i>
                    </a>
                </div>
            )}
            </div>
        </div>
    );
};

export default ActivityFeed;