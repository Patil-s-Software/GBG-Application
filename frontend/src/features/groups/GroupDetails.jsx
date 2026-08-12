import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Alert } from 'react-bootstrap';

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
import { getAvatar } from '../../util/avatarHelper';
import { ErrorEmpty } from '../../components/errorpages';

// --- NEW: Helper to map GroupCategories to Icons ---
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

const GroupDetails = () => {
    const { id } = useParams();

    const [group, setGroup] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('expenses');

    const [isMembersModalOpen, setIsMembersModalOpen] = useState(false);
    const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);

    const [pageError, setPageError] = useState(null);
    const [pageSuccess, setPageSuccess] = useState(null);
    const [memberError, setMemberError] = useState(null);
    const [memberSuccess, setMemberSuccess] = useState(null);
    const [status, setStatus] = useState('');

    useEffect(() => {
        const fetchGroup = async () => {
            try {
                const data = await getGroupDetails(id);
                setGroup(data);
            } catch (err) {
                setPageError("Failed to load group details");
            } finally {
                setLoading(false);
            }
        };
        fetchGroup();
    }, [id]);

    const extractApiError = (err, fallback) =>
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        (typeof err?.response?.data === 'string' ? err.response.data : null) ||
        fallback;

    const handleAddExpense = async (expenseData) => {
        setPageError(null);
        setPageSuccess(null);
        try {
            await createExpense(expenseData);
            const updatedGroup = await getGroupDetails(id);
            setGroup(updatedGroup);
            setPageSuccess("Expense added successfully");
            setIsExpenseModalOpen(false);
        } catch (err) {
            console.error(err);
            setPageError(extractApiError(err, "Failed to save expense"));
        }
    };

    const handleAddMember = async (email) => {
        setMemberError(null);
        setMemberSuccess(null);
        try {
            const data = await addMembersToGroup(id, email);
            const updatedGroupData = await getGroupDetails(id);
            setGroup(updatedGroupData);
            setMemberSuccess(data.message.email + data.message.message || "Member added successfully");
            setStatus(data.message.status);
            return data;
        } catch (err) {
            setMemberError(extractApiError(err, "Failed to add member"));
            throw err;
        }
    };

    // --- NEW: Helper to calculate spend over the last 30 days ---
    const calculateRecentSpend = (expenses, days = 30) => {
        if (!expenses || expenses.length === 0) return 0;
        const cutoff = new Date();
        cutoff.setDate(cutoff.getDate() - days);
        
        return expenses
            .filter(e => new Date(e.time || e.createdAt) >= cutoff)
            .reduce((sum, e) => sum + Number(e.amount || 0), 0);
    };

    if (loading)
        return (
            <div className="text-center mt-5">
                <div className="spinner-border text-primary"></div>
            </div>
        );

    if (!group)
        return <div className="text-center mt-5"><ErrorEmpty /></div>;

    const members = group?.members ?? [];
    const expenses = group?.expenses ?? [];
    const balances = group?.balances ?? [];
    
    // Calculate 30-day spend for the header
    const totalSpent30Days = calculateRecentSpend(expenses, 30);

    return (
        <div className="container-fluid py-4 animate-fade-in">

            {pageSuccess && (
                <Alert variant="success" dismissible onClose={() => setPageSuccess(null)}>
                    {pageSuccess}
                </Alert>
            )}

            {pageError && (
                <Alert variant="danger" dismissible onClose={() => setPageError(null)}>
                    {pageError}
                </Alert>
            )}

            <AddExpenseModal
                isOpen={isExpenseModalOpen}
                onClose={() => setIsExpenseModalOpen(false)}
                group={group}
                onSubmit={handleAddExpense}
            />

            <MembersListModal
                isOpen={isMembersModalOpen}
                onClose={() => {
                    setIsMembersModalOpen(false);
                    setMemberError(null);
                    setMemberSuccess(null);
                }}
                members={members}
                onAddMember={handleAddMember}
                success={memberSuccess}
                error={memberError}
                status={status}
            />

            {/* HEADER */}
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-start mb-4 bg-body-tertiary p-4 rounded-3 border gap-3">
                <div>
                    <h2 className="fw-bold mb-1 d-flex align-items-center gap-2">
                        {/* Render beautiful enum strings with icons */}
                        {group.name} 
                        <span className="badge bg-light text-secondary border fs-6 d-flex align-items-center gap-1">
                            <i className={getGroupIcon(group.category)}></i>
                            {group.category?.replace(/_/g, ' ')}
                        </span>
                    </h2>
                    <p className="text-muted mb-2">{group.description}</p>

                    <div
                        className="btn btn-light border d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill mt-2 hover-shadow transition-all"
                        onClick={() => setIsMembersModalOpen(true)}
                    >
                        <div className="d-flex align-items-center">
                            <div className="d-flex ms-1">
                                {members.slice(0, 3).map((m, i) => (
                                    <div
                                        key={m.email}
                                        className="rounded-circle border border-white bg-secondary text-white d-flex align-items-center justify-content-center fw-bold"
                                        style={{
                                            width: '28px', height: '28px',
                                            marginLeft: i > 0 ? '-10px' : '0',
                                            fontSize: '11px'
                                        }}
                                    >
                                        {getAvatar(m?.avatar_url) || (m?.full_name ? m.full_name[0].toUpperCase() : 'U')}
                                    </div>
                                ))}
                            </div>
                            <span className="ms-2 small fw-bold text-secondary">
                                {members.length} members
                            </span>
                        </div>
                        <i className="bi bi-chevron-right small text-muted"></i>
                    </div>
                </div>

                {/* --- UPDATED: Group Spend instead of User Balance --- */}
                <div className="text-md-end text-start mt-3 mt-md-0">
                    <small className="text-muted d-block text-uppercase fw-bold" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>
                        Total Spent (Last 30 Days)
                    </small>
                    <span className="h3 fw-bold text-body-emphasis">
                        ₹{totalSpent30Days.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                </div>
            </div>

            {/* ACTIONS */}
            <div className="d-flex gap-2 mb-4">
                <Button variant="primary" onClick={() => setIsExpenseModalOpen(true)}>
                    <i className="bi bi-plus-lg me-1"></i> Add Expense
                </Button>
                
                {/* Switch to Balances tab if they want to settle */}
                <Button variant="secondary" onClick={() => setActiveTab('balances')}>
                    <i className="bi bi-cash-coin me-1"></i> Settle Up
                </Button>
            </div>

            {/* TABS */}
            <ul className="nav nav-tabs mb-4">
                <li className="nav-item">
                    <button
                        className={`nav-link ${activeTab === 'expenses' ? 'active fw-bold' : 'text-muted'}`}
                        onClick={() => setActiveTab('expenses')}
                    >
                        Expenses
                    </button>
                </li>
                <li className="nav-item">
                    <button
                        className={`nav-link ${activeTab === 'balances' ? 'active fw-bold' : 'text-muted'}`}
                        onClick={() => setActiveTab('balances')}
                    >
                        Balances
                    </button>
                </li>
            </ul>

            {/* CONTENT */}
            <div className="row">
                <div className="col-lg-8">
                    {activeTab === 'expenses'
                        ? <ExpenseList expenses={expenses} />
                        : <GroupBalances balances={balances} />}
                </div>

                <div className="col-lg-4 d-none d-lg-block">
                    {activeTab === 'expenses' && (
                        <GroupBalances balances={balances} />
                    )}
                </div>
            </div>
        </div>
    );
};

export default GroupDetails;