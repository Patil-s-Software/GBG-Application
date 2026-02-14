// src/features/dashboard/Dashboard.jsx
import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getDashboardData } from '../../services/dashboardService';
import { addGroup } from '../../services/groupService';

// Import Components
import DashboardStats from '../../components/common/DashboardStats';
import SettlementList from '../../components/common/SettlementList'; // Updated component
import PendingApprovals from '../../components/common/PendingApprovals'; // New component
import ActivityFeed from '../../components/common/ActivityFeed';
import ActiveGroups from '../../components/common/ActiveGroups';
import CreateGroupModal from '../../components/common/CreateGroupModal';

const Dashboard = () => {
    const { user } = useAuth();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    // Modal State
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    // 1. Fetch Data
    const fetchDashboardData = useCallback(async (isRefresh = false) => {
        if (!isRefresh) setLoading(true);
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

    // 3. Handler for group creation
    const handleGroupCreated = async (newGroupData) => {
        try {
              await addGroup(newGroupData);
            } catch (err) {
              console.error(err);
              alert("Failed to create group");
            }
        setIsCreateModalOpen(false);
        fetchDashboardData(true);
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

            {/* --- NEW: Pending Approvals Widget --- */}
            {/* Pass fetchDashboardData so approving a payment refreshes the balance stats */}
            <PendingApprovals onRefresh={fetchDashboardData} />

            {/* 1. Stats Row */}
            <DashboardStats balance={data?.balance} />

            <div className="row g-4">
                {/* Left Column (Main Content) */}
                <div className="col-lg-8">
                    
                    {/* 2. Settlement List (Updated) */}
                    {/* Pass onRefresh so initiating a payment refreshes data */}
                    <div className="mb-4">
                         <SettlementList 
                            debts={data?.debts} 
                            onRefresh={fetchDashboardData} 
                         />
                    </div>
                    
                    {/* 3. Active Groups Grid */}
                    <div className="d-flex justify-content-between align-items-center mb-3">
                        <h5 className="fw-bold mb-0 text-body-emphasis">Your Groups</h5>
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