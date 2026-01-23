import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import CreateGroupModal from './CreateGroupModal';

const GroupList = () => {
    const navigate = useNavigate();
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    // MOCK DATA (Replace with API call in Sprint 2)
    const [groups, setGroups] = useState([
        { id: 1, name: "Goa Trip", category: "Trip", balance: -500, members: 4 },
        { id: 2, name: "Flat 101", category: "Home", balance: 1200, members: 3 },
        { id: 3, name: "Office Lunch", category: "Other", balance: 0, members: 8 },
    ]);

    const handleCreateGroup = (newGroupData) => {
        // Logic to send to API
        console.log("Creating Group:", newGroupData);
        
        // Optimistic UI Update (Mock)
        const newGroup = { 
            id: Date.now(), 
            ...newGroupData, 
            balance: 0, 
            members: 1 
        };
        setGroups([...groups, newGroup]);
    };

    const getIcon = (category) => {
        switch(category) {
            case 'Trip': return '✈️';
            case 'Home': return '🏠';
            case 'Couple': return '❤️';
            default: return '📄';
        }
    };

    return (
        <div className="container-fluid py-4">
            {/* Header Section */}
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h2 className="fw-bold">My Groups</h2>
                    <p className="text-muted">Manage your shared expenses.</p>
                </div>
                <button 
                    className="btn btn-primary d-flex align-items-center gap-2 shadow-sm"
                    onClick={() => setIsModalOpen(true)}
                >
                    <i className="bi bi-plus-lg"></i>
                    <span className="d-none d-md-block">Create Group</span>
                </button>
            </div>

            {/* Groups Grid */}
            <div className="row g-4">
                {groups.map((group) => (
                    <div key={group.id} className="col-md-6 col-lg-4">
                        <div 
                            className="card h-100 shadow-sm border hover-shadow"
                            style={{ cursor: 'pointer', transition: 'transform 0.2s' }}
                            onClick={() => navigate(`/groups/${group.id}`)}
                            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-3px)'}
                            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                        >
                            <div className="card-body">
                                <div className="d-flex justify-content-between mb-3">
                                    <div className="d-flex gap-3 align-items-center">
                                        {/* Icon Box */}
                                        <div className="bg-body-tertiary rounded-3 d-flex align-items-center justify-content-center fs-4" 
                                             style={{ width: '48px', height: '48px' }}>
                                            {getIcon(group.category)}
                                        </div>
                                        <div>
                                            <h5 className="card-title fw-bold mb-0">{group.name}</h5>
                                            <small className="text-muted">{group.category}</small>
                                        </div>
                                    </div>
                                </div>

                                <hr className="my-3 text-secondary opacity-25"/>

                                <div className="d-flex justify-content-between align-items-center">
                                    <small className="text-muted">
                                        <i className="bi bi-people me-1"></i> {group.members} people
                                    </small>

                                    {/* Balance Badge */}
                                    {group.balance === 0 ? (
                                        <span className="badge bg-secondary-subtle text-secondary-emphasis rounded-pill px-3">
                                            Settled
                                        </span>
                                    ) : group.balance > 0 ? (
                                        <span className="badge bg-success-subtle text-success rounded-pill px-3">
                                            Gets ₹{group.balance}
                                        </span>
                                    ) : (
                                        <span className="badge bg-danger-subtle text-danger rounded-pill px-3">
                                            Owes ₹{Math.abs(group.balance)}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}

                {/* Empty State (if no groups) */}
                {groups.length === 0 && (
                    <div className="col-12 text-center py-5">
                        <div className="mb-3 fs-1 text-muted">📂</div>
                        <h5 className="fw-bold">No groups found</h5>
                        <p className="text-muted">Create a group to start tracking expenses.</p>
                    </div>
                )}
            </div>

            {/* The Modal */}
            <CreateGroupModal 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)} 
                onSubmit={handleCreateGroup}
            />
        </div>
    );
};

export default GroupList;