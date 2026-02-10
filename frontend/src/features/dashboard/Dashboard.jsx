// src/features/dashboard/Dashboard.jsx
import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getDashboardData } from '../../services/dashboardService';

// Import Components
import DashboardStats from '../../components/common/DashboardStats';
import SettlementList from '../../components/common/SettlementList';
import ActivityFeed from '../../components/common/ActivityFeed';
import ActiveGroups from '../../components/common/ActiveGroups'; // (Assumed you create this similarly)
import CreateGroupModal from '../../components/common/CreateGroupModal';

const Dashboard = () => {
    const { user } = useAuth();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // In Sprint 3, this API will return the structure we defined
                const result = await getDashboardData();
                setData(result);
            } catch (error) {
                console.error("Dashboard load failed", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) return <div className="text-center mt-5"><div className="spinner-border text-primary"></div></div>;

    return (
        <div className="container-fluid py-4">
            {/* Header */}
            <div className="mb-4">
                <h2 className="fw-bold">Hello, {user?.full_name?.split(' ')[0]}! 👋</h2>
                <p className="text-muted">Here is your financial overview.</p>
            </div>

            {/* 1. Stats Row */}
            <DashboardStats balance={data?.balance} />

            <div className="row g-4">
                {/* Left Column (Main Content) */}
                <div className="col-lg-8">
                    {/* 2. Settlement List (High Priority) */}
                    <SettlementList debts={data?.debts} />
                    
                    {/* 3. Active Groups Grid */}
                    <h5 className="fw-bold mb-3">Your Groups</h5>
                    <ActiveGroups 
                        groups={data.groups} 
                        onCreateGroup={() => setIsCreateModalOpen(true)} 
                    />

                    <CreateGroupModal 
                        isOpen={isCreateModalOpen} 
                        onClose={() => setIsCreateModalOpen(false)} 
                    />
                </div>

                {/* Right Column (Side Content) */}
                <div className="col-lg-4">
                    {/* 4. Activity Feed */}
                    <ActivityFeed activities={data?.recentActivity} />
                </div>
            </div>
        </div>
    );
};

export default Dashboard;