// src/features/dashboard/Dashboard.jsx
import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getDashboardData } from '../../services/dashboardService';

// Import Components
import DashboardStats from '../../components/common/DashboardStats';
import SettlementList from '../../components/common/SettlementList';
import ActivityFeed from '../../components/common/ActivityFeed';
import ActiveGroups from '../../components/common/ActiveGroups';
import CreateGroupModal from '../../components/common/CreateGroupModal';
import { addGroup } from '../../services/groupService';

const Dashboard = () => {
    const { user } = useAuth();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    // Modal State
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    // 1. Define fetchData outside useEffect so we can reuse it
    const fetchDashboardData = useCallback(async (isRefresh = false) => {
        if (!isRefresh) setLoading(true); // Only show spinner on initial load
        try {
            const result = await getDashboardData();
            setData(result);
        } catch (error) {
            console.error("Dashboard load failed", error);
        } finally {
            if (!isRefresh) setLoading(false);
        }
    }, []);

    // 2. Initial Load
    useEffect(() => {
        fetchDashboardData();
    }, [fetchDashboardData]);

    // 3. Handler for when a group is successfully created
    const handleGroupCreated = async (newGroupData) => {
        try {
              await addGroup(newGroupData);
            //   await loadGroups(); // reload from backend (source of truth)
            //   setIsModalOpen(false);
            } catch (err) {
              console.error(err);
              alert("Failed to create group");
            }
        setIsCreateModalOpen(false); // Close the modal
        fetchDashboardData(true);    // Refresh data (silently)
    };

    if (loading) return (
        <div className="d-flex justify-content-center align-items-center vh-100">
            <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
            </div>
        </div>
    );

    return (
        <div className="container-fluid py-4 animate-fade-in">
            {/* Header */}
            <div className="mb-4">
                <h2 className="fw-bold text-body-emphasis">Hello, {user?.full_name?.split(' ')[0]}! 👋</h2>
                <p className="text-body-secondary">Here is your financial overview.</p>
            </div>

            {/* 1. Stats Row */}
            <DashboardStats balance={data?.balance} />

            <div className="row g-4">
                {/* Left Column (Main Content) */}
                <div className="col-lg-8">
                    
                    {/* 2. Settlement List (High Priority) */}
                    <div className="mb-4">
                         <SettlementList debts={data?.debts} />
                    </div>
                    
                    {/* 3. Active Groups Grid */}
                    <div className="d-flex justify-content-between align-items-center mb-3">
                        <h5 className="fw-bold mb-0 text-body-emphasis">Your Groups</h5>
                        {/* Optional: Small 'Add' button here too if needed */}
                    </div>

                    <ActiveGroups 
                        groups={data?.groups} 
                        onCreateGroup={() => setIsCreateModalOpen(true)} 
                    />

                    {/* The Modal */}
                    <CreateGroupModal 
                        isOpen={isCreateModalOpen} 
                        onClose={() => setIsCreateModalOpen(false)}
                        onSubmit={handleGroupCreated}
                    />
                </div>

                {/* Right Column (Side Content) */}
                <div className="col-lg-4">
                    {/* 4. Activity Feed */}
                    <h5 className="fw-bold mb-3 text-body-emphasis">Recent Activity</h5>
                    <ActivityFeed activities={data?.recentActivity} />
                </div>
            </div>
        </div>
    );
};

export default Dashboard;