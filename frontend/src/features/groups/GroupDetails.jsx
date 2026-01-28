import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getGroupDetails } from '../../services/groupService';

import ExpenseList from '../../components/common/ExpenseList';
import GroupBalances from '../../components/common/GroupBalances';
import Button from '../../components/common/Button';
import { createExpense } from '../../services/expenseService';
import AddExpenseModal from '../../components/common/AddExpenseModal';
import { categoryNameConverter } from '../../util/categoryConverter';

const GroupDetails = () => {
    const { id } = useParams();
    // const navigate = useNavigate();
    
    const [group, setGroup] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('expenses'); // 'expenses' or 'balances'

    const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);

    // Step C: Define the Handler
    const handleAddExpense = async (expenseData) => {
        try {
            // 1. Call API
            const newExpense = await createExpense(expenseData);
            
            // 2. Optimistic Update (Optional)
            // Or just re-fetch the group details to get updated balances
            // For now, let's just push it to the list visually
            const updatedExpenses = [newExpense, ...group.expenses];
            setGroup({ ...group, expenses: updatedExpenses });
            
            // Ideally: fetchGroup(); // to recalculate balances from backend
        } catch (error) {
            alert("Failed to save expense");
        }
    };

    useEffect(() => {
        const fetchGroup = async () => {
            try {
                const data = await getGroupDetails(id);
                console.log(data);
                
                setGroup(data);
            } catch (error) {
                console.error("Failed to load group");
            } finally {
                setLoading(false);
            }
        };
        fetchGroup();
    }, [id]);

    if (loading) return <div className="text-center mt-5"><div className="spinner-border text-primary"></div></div>;
    if (!group) return <div className="text-center mt-5">Group not found</div>;

    return (
        <div className="container-fluid py-4">
            
            {/* 1. Header Section */}
            <div className="d-flex justify-content-between align-items-start mb-4 bg-body-tertiary p-4 rounded-3 border">
                {/* Modal Layer */}
            {group && (
                <AddExpenseModal
                    isOpen={isExpenseModalOpen}
                    onClose={() => setIsExpenseModalOpen(false)}
                    group={group} // Pass the full group object (needed for members list)
                    onSubmit={handleAddExpense}
                />
            )}
                <div>
                    <h2 className="fw-bold mb-1">{group.name + categoryNameConverter(group.category)}</h2>
                    <p className="text-muted mb-0">{group.description}</p>
                    <div className="mt-2 text-small text-muted">
                        <i className="bi bi-people-fill me-1"></i> {group.members?.length || 0} members                    </div>
                </div>
                
                {/* Total Balance Badge */}
                <div className="text-end">
                    <small className="text-muted d-block text-uppercase" style={{ fontSize: '0.7rem' }}>Your Balance</small>
                    <span className={`h4 fw-bold ${group.userTotalBalance >= 0 ? 'text-success' : 'text-danger'}`}>
                        {group.userTotalBalance >= 0 ? '+' : ''}₹{Math.abs(group.userTotalBalance)}
                    </span>
                </div>
            </div>

            {/* 2. Action Buttons */}
            <div className="d-flex gap-2 mb-4">
                {/* In the Action Buttons section */}
                <Button variant="primary" onClick={() => setIsExpenseModalOpen(true)}>
                    <i className="bi bi-plus-lg me-1"></i> Add Expense
                </Button>
                <Button variant="secondary" onClick={() => console.log("Open Settle Up Modal")}>
                    <i className="bi bi-cash-coin me-1"></i> Settle Up
                </Button>
            </div>

            {/* 3. Tabs Navigation */}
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

            {/* 4. Tab Content */}
            <div className="row">
                <div className="col-lg-8">
                    {activeTab === 'expenses' ? (
                        <ExpenseList expenses={group.expenses} />
                    ) : (
                        <GroupBalances balances={group.balances} />
                    )}
                </div>
                
                {/* Desktop Side Panel (Always show balances on large screens?) */}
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