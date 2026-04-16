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

const GroupDetails = () => {
    const { id } = useParams();

    const [group, setGroup] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('expenses');

    const [isMembersModalOpen, setIsMembersModalOpen] = useState(false);
    const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);

    // ⭐ NEW STATES
    const [pageError, setPageError] = useState(null);
    const [pageSuccess, setPageSuccess] = useState(null);
    const [memberError, setMemberError] = useState(null);
    const [memberSuccess, setMemberSuccess] = useState(null);
    const [status, setStatus] = useState('');
    // Fetch Group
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

    // ⭐ Safe extractor
    const extractApiError = (err, fallback) =>
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        (typeof err?.response?.data === 'string' ? err.response.data : null) ||
        fallback;

    // Add Expense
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

    // Add Member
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

    return (
        <div className="container-fluid py-4">

            {/* ⭐ GLOBAL SUCCESS / ERROR ALERT */}
            {pageSuccess && (
                <Alert
                    variant="success"
                    dismissible
                    onClose={() => setPageSuccess(null)}
                >
                    {pageSuccess}
                </Alert>
            )}

            {pageError && (
                <Alert
                    variant="danger"
                    dismissible
                    onClose={() => setPageError(null)}
                >
                    {pageError}
                </Alert>
            )}

            {/* MODALS */}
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
                    <h2 className="fw-bold mb-1">
                        {group.name} {categoryNameConverter(group.category)}
                    </h2>
                    <p className="text-muted mb-2">{group.description}</p>

                    {/* Members Badge */}
                    <div
                        className="btn btn-light border d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill mt-2"
                        onClick={() => setIsMembersModalOpen(true)}
                        style={{ cursor: 'pointer' }}
                    >
                        <div className="d-flex align-items-center">
                            <div className="d-flex ms-1">
                                {members.slice(0, 3).map((m, i) => (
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

                {/* Balance */}
                <div className="text-md-end">
                    <small className="text-muted d-block text-uppercase" style={{ fontSize: '0.7rem' }}>
                        Your Balance
                    </small>
                    <span className={`h4 fw-bold ${group.userTotalBalance >= 0 ? 'text-success' : 'text-danger'}`}>
                        {group.userTotalBalance >= 0 ? '+' : '-'}
                        {group.currency} {Math.abs(group.userTotalBalance)}
                    </span>
                </div>
            </div>

            {/* ACTIONS */}
            <div className="d-flex gap-2 mb-4">
                <Button variant="primary" className='text-body-secondary' onClick={() => setIsExpenseModalOpen(true)}>
                    <i className="bi bi-plus-lg me-1 text-body-secondary"></i> Add Expense
                </Button>
                <Button variant="secondary">
                    <i className="bi bi-cash-coin me-1"></i> Settle Up
                </Button>
            </div>

            {/* TABS */}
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