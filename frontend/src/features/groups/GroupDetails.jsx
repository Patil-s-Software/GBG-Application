import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

// Services
import { getGroupDetails, addMembersToGroup } from '../../services/groupService';
import { createExpense } from '../../services/expenseService';

// Components
import ExpenseList from '../../components/common/ExpenseList';
import GroupBalances from '../../components/common/GroupBalances';
import Button from '../../components/common/Button';
import AddExpenseModal from '../../components/common/AddExpenseModal';
import MembersListModal from '../../components/common/MembersListModal';

// Utilities
import { categoryNameConverter } from '../../util/categoryConverter';

const GroupDetails = () => {
    const { id } = useParams();
    
    // State
    const [group, setGroup] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('expenses'); // 'expenses' or 'balances'
    
    // Modal States
    const [isMembersModalOpen, setIsMembersModalOpen] = useState(false);
    const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);

    // 1. Fetch Group Data
    useEffect(() => {
        const fetchGroup = async () => {
            try {
                const data = await getGroupDetails(id);
                setGroup(data);
            } catch (error) {
                console.error("Failed to load group");
            } finally {
                setLoading(false);
            }
        };
        fetchGroup();
    }, [id]);

    // 2. Handle Add Expense
    const handleAddExpense = async (expenseData) => {
        try {
            // Call API
            const newExpense = await createExpense(expenseData);
            
            // Optimistic Update: Add to list immediately
            const updatedExpenses = [newExpense, ...group.expenses];
            
            // Ideally, you should also re-calculate balances here or re-fetch the group
            // For MVP, we just update the list so the user sees the item
            setGroup({ ...group, expenses: updatedExpenses });
            
        } catch (error) {
            console.error(error);
            alert("Failed to save expense");
        }
    };

    // 3. Handle Add Member
    // 3. Handle Add Member
// 3. Handle Add Member
const handleAddMember = async (email) => {
    try {
        // 1. Call API to add the member (We ignore the response since it's just emails)
        await addMembersToGroup(id, [email]);

        // 2. RE-FETCH the full group details
        // This is necessary because we need the new member's ID and Name from the DB
        const updatedGroupData = await getGroupDetails(id);

        // 3. Update the state with the fresh data from backend
        setGroup(updatedGroupData); 

    } catch (error) {
        // console.error(error);
        throw error; // This allows the Modal to show the red error message
    }
};

    if (loading) return <div className="text-center mt-5"><div className="spinner-border text-primary"></div></div>;
    if (!group) return <div className="text-center mt-5">Group not found</div>;

    return (
        <div className="container-fluid py-4">
            
            {/* --- MODALS --- */}
            {group && (
                <AddExpenseModal
                    isOpen={isExpenseModalOpen}
                    onClose={() => setIsExpenseModalOpen(false)}
                    group={group}
                    onSubmit={handleAddExpense}
                />
            )}

            <MembersListModal 
                isOpen={isMembersModalOpen}
                onClose={() => setIsMembersModalOpen(false)}
                members={group.members}
                onAddMember={handleAddMember}
            />

            {/* --- HEADER SECTION --- */}
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-start mb-4 bg-body-tertiary p-4 rounded-3 border gap-3">
                
                {/* Left Side: Title & Info */}
                <div>
                    <h2 className="fw-bold mb-1">
                        {group.name} {categoryNameConverter(group.category)}
                    </h2>
                    <p className="text-muted mb-2">{group.description}</p>
                    
                    {/* Members Badge (Clickable) */}
                    <div 
                        className="btn btn-light border d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill mt-2"
                        onClick={() => setIsMembersModalOpen(true)}
                        style={{ cursor: 'pointer' }}
                    >
                        <div className="d-flex align-items-center">
                            {/* Stacked Avatars */}
                            <div className="d-flex ms-1">
                                {group.members.slice(0, 3).map((m, i) => (
                                    <div 
                                        key={m.email} 
                                        className="rounded-circle border border-white bg-secondary text-white d-flex align-items-center justify-content-center small"
                                        style={{ 
                                            width: '24px', 
                                            height: '24px', 
                                            marginLeft: i > 0 ? '-8px' : '0', 
                                            fontSize: '10px' 
                                        }}
                                    >
                                        {m.name ? m.name.charAt(0).toUpperCase() : '?'}
                                    </div>
                                ))}
                            </div>
                            
                            <span className="ms-2 small fw-bold text-secondary">
                                {group.members.length} members
                            </span>
                        </div>
                        <i className="bi bi-chevron-right small text-muted"></i>
                    </div>
                </div>

                {/* Right Side: Total Balance */}
                <div className="text-md-end">
                    <small className="text-muted d-block text-uppercase" style={{ fontSize: '0.7rem' }}>Your Balance</small>
                    <span className={`h4 fw-bold ${group.userTotalBalance >= 0 ? 'text-success' : 'text-danger'}`}>
                        {group.userTotalBalance >= 0 ? '+' : ''}
                        {group.currency} {Math.abs(group.userTotalBalance)}
                    </span>
                </div>
            </div>

            {/* --- ACTION BUTTONS --- */}
            <div className="d-flex gap-2 mb-4">
                <Button variant="primary" onClick={() => setIsExpenseModalOpen(true)}>
                    <i className="bi bi-plus-lg me-1"></i> Add Expense
                </Button>
                <Button variant="secondary" onClick={() => console.log("Open Settle Up Modal")}>
                    <i className="bi bi-cash-coin me-1"></i> Settle Up
                </Button>
            </div>

            {/* --- TABS NAVIGATION --- */}
            <ul className="nav nav-tabs mb-4">
                <li className="nav-item">
                    <button 
                        className={`nav-link ${activeTab === 'expenses' ? 'active fw-bold' : ''}`}
                        onClick={() => setActiveTab('expenses')}
                    >
                        Expenses
                    </button>
                </li>
                <li className="nav-item">
                    <button 
                        className={`nav-link ${activeTab === 'balances' ? 'active fw-bold' : ''}`}
                        onClick={() => setActiveTab('balances')}
                    >
                        Balances
                    </button>
                </li>
            </ul>

            {/* --- TAB CONTENT --- */}
            <div className="row">
                {/* Main Content Area */}
                <div className="col-lg-8">
                    {activeTab === 'expenses' ? (
                        <ExpenseList expenses={group.expenses} />
                    ) : (
                        <GroupBalances balances={group.balances} />
                    )}
                </div>
                
                {/* Desktop Sidebar (Always shows balances) */}
                <div className="col-lg-4 d-none d-lg-block">
                    {activeTab === 'expenses' && (
                        <GroupBalances balances={group.balances} />
                    )}
                </div>
            </div>
        </div>
    );
};

export default GroupDetails;