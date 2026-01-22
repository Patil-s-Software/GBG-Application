// src/features/dashboard/components/ActivityFeed.jsx
import React from 'react';

const formatTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);

    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    return date.toLocaleDateString(); // Fallback to date
};

const ActivityFeed = ({ activities }) => {
    return (
        <div className="card shadow-sm h-100">
            <div className="card-header bg-body border-0 pt-3">
                <h5 className="card-title fw-bold">Recent Activity</h5>
            </div>
            <div className="card-body p-0">
                {!activities?.length ? (
                    <p className="text-center text-muted py-4">No recent activity.</p>
                ) : (
                    <ul className="list-group list-group-flush">
                        {activities.map((activity) => (
                            <li key={activity.id} className="list-group-item px-4 py-3">
                                <div className="d-flex justify-content-between mb-1">
                                    <span className="badge bg-light text-dark border">
                                        {activity.groupName}
                                    </span>
                                    <small className="text-muted" style={{ fontSize: '0.75rem' }}>
                                        {formatTimeAgo(activity.timestamp)}
                                    </small>
                                </div>
                                <p className="mb-0 text-body-secondary small">
                                    {activity.description}
                                </p>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
};

export default ActivityFeed;