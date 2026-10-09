import React, { useEffect, useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { Alert } from 'react-bootstrap';

// Services
import { getGroupDetails, addMembersToGroup } from '../../services/groupService';
import { createExpense, getGroupExpenses, deleteExpense, updateExpense } from '../../services/expenseService';

// Components
import ExpenseList from '../../components/common/ExpenseList';
import Button from '../../components/common/Button';
import AddExpenseModal from '../../components/common/AddExpenseModal';
import MembersListModal from '../../components/common/MembersListModal';
import ExpenseDetailsModal from '../../components/common/ExpenseDetailsModal'; // <-- Import

// Utilities
import { getAvatar } from '../../util/avatarHelper';
import { ErrorEmpty } from '../../components/errorpages';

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

    const [expenses, setExpenses] = useState([]);
    const [expensePage, setExpensePage] = useState(0);
    const [hasMoreExpenses, setHasMoreExpenses] = useState(true);
    const [loadingExpenses, setLoadingExpenses] = useState(false);

    const [isMembersModalOpen, setIsMembersModalOpen] = useState(false);
    const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
    
    // Edit State
    const [expenseToEdit, setExpenseToEdit] = useState(null);

    // View Modal State
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [viewExpenseId, setViewExpenseId] = useState(null);

    const [pageError, setPageError] = useState(null);
    const [pageSuccess, setPageSuccess] = useState(null);
    const [memberError, setMemberError] = useState(null);
    const [memberSuccess, setMemberSuccess] = useState(null);
    const [status, setStatus] = useState('');

    const [spendFilter, setSpendFilter] = useState(1);
    const [isUpdatingSpend, setIsUpdatingSpend] = useState(false);

    const handleSpendFilterChange = async (newMonths) => {
    setSpendFilter(newMonths);
    setIsUpdatingSpend(true);
    try {
        // Silently fetch the updated group data behind the scenes
        const updatedGroupData = await getGroupDetails(id, newMonths);
        setGroup(updatedGroupData);
    } catch (err) {
        console.error("Failed to update spend filter", err);
    } finally {
        setIsUpdatingSpend(false);
    }
    
};

    const handleViewExpense = (expenseId) => {
        setViewExpenseId(expenseId);
        setIsViewModalOpen(true);
    };

    const loadExpenses = useCallback(async (pageNumber) => {
        setLoadingExpenses(true);
        try {
            const data = await getGroupExpenses(id, pageNumber, 10);
            const fetchedExpenses = data.content || data || []; 
            const isLastPage = data.last !== undefined ? data.last : fetchedExpenses.length < 10;
            
            if (pageNumber === 0) {
                setExpenses(fetchedExpenses);
            } else {
                setExpenses(prev => [...prev, ...fetchedExpenses]);
            }
            
            setHasMoreExpenses(!isLastPage);
            setExpensePage(pageNumber);
        } catch (err) {
            console.error("Failed to fetch expenses", err);
            setPageError("Failed to load group expenses.");
        } finally {
            setLoadingExpenses(false);
        }
    }, [id]);

    useEffect(() => {
    const fetchInitialData = async () => {
        try {
            const groupData = await getGroupDetails(id, 1); // Pass 1 initially
            setGroup(groupData);
            await loadExpenses(0); 
        } catch (err) {
            setPageError("Failed to load group details");
        } finally {
            setLoading(false);
        }
    };
    fetchInitialData();
}, [id, loadExpenses]);

    const extractApiError = (err, fallback) =>
        err?.response?.data?.message || err?.response?.data?.error || fallback;

    const handleSaveExpense = async (expenseData, isBulk = false) => {
        setPageError(null);
        setPageSuccess(null);
        
        try {
            if (expenseToEdit) {
                // --- ACTUAL API CALL ---
                // Pass the ID from the expense currently being edited
                await updateExpense(expenseToEdit.id, expenseData);
                setPageSuccess("Expense updated successfully");
            } else {
                const endpoint = isBulk ? '/api/expenses/bulk' : '/api/expenses';
                await createExpense(expenseData, endpoint); 
                setPageSuccess("Expense added successfully");
            }
            
            // Refresh the UI
            const updatedGroup = await getGroupDetails(id);
            setGroup(updatedGroup);
            await loadExpenses(0); 
            
            setIsExpenseModalOpen(false);
            setExpenseToEdit(null);
        } catch (err) {
            console.error("Save Error:", err);
            // Better error extraction
            const message = err?.response?.data?.message || "Failed to save expense";
            setPageError(message);
        }
    };


    const handleEditClick = (expense) => {
        setExpenseToEdit(expense);
        setIsExpenseModalOpen(true);
    };

    const handleDeleteClick = async (expenseId) => {
        if (!window.confirm("Are you sure you want to delete this expense? This action cannot be undone.")) {
            return;
        }

        setPageError(null);
        try {
            await deleteExpense(expenseId);
            
            const updatedGroup = await getGroupDetails(id);
            setGroup(updatedGroup);
            await loadExpenses(0);
            
            setPageSuccess("Expense deleted successfully");
        } catch (err) {
            console.error(err);
            setPageError(extractApiError(err, "Failed to delete expense"));
        }
    };

    const handleAddMember = async (email) => {
        setMemberError(null);
        setMemberSuccess(null);
        try {
            const data = await addMembersToGroup(id, email);
            const updatedGroupData = await getGroupDetails(id);
            setGroup(updatedGroupData);
            
            setMemberSuccess(data?.message?.email + " added successfully" || "Member added successfully");
            setStatus(data?.message?.status || 'SUCCESS');
            return data;
        } catch (err) {
            setMemberError(extractApiError(err, "Failed to add member"));
            throw err;
        }
    };


    if (loading) {
        return (
            <div className="text-center mt-5">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }

    if (!group) return <div className="text-center mt-5"><ErrorEmpty /></div>;

    const members = group?.members ?? [];

    return (
        <div className="container-fluid py-4 animate-fade-in">
            {pageSuccess && <Alert variant="success" dismissible onClose={() => setPageSuccess(null)}>{pageSuccess}</Alert>}
            {pageError && <Alert variant="danger" dismissible onClose={() => setPageError(null)}>{pageError}</Alert>}

            <AddExpenseModal
                isOpen={isExpenseModalOpen}
                onClose={() => {
                    setIsExpenseModalOpen(false);
                    setExpenseToEdit(null); 
                }}
                group={group}
                onSubmit={handleSaveExpense}
                expenseToEdit={expenseToEdit} 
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

            {/* --- NEW: The Expense Details Modal --- */}
            <ExpenseDetailsModal
                isOpen={isViewModalOpen}
                onClose={() => {
                    setIsViewModalOpen(false);
                    setViewExpenseId(null);
                }}
                expenseId={viewExpenseId}
            />

            <div className="d-flex flex-column flex-md-row justify-content-between align-items-start mb-4 bg-body-tertiary p-4 rounded-3 border gap-3 shadow-sm">
                <div>
                    <h2 className="fw-bold mb-1 d-flex align-items-center gap-2">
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
                                        className="rounded-circle border border-white bg-secondary text-white d-flex align-items-center justify-content-center fw-bold shadow-sm"
                                        style={{ width: '28px', height: '28px', marginLeft: i > 0 ? '-10px' : '0', fontSize: '11px' }}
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

                <div className="text-md-end text-start mt-3 mt-md-0 bg-white p-3 rounded border shadow-sm w-100 position-relative" style={{ maxWidth: '270px' }}>
    
    <div className="d-flex justify-content-between align-items-center mb-2">
        <small className="text-muted d-block text-uppercase fw-bold" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>
            <i className="bi bi-graph-up-arrow me-1 text-primary"></i> Total Spend
        </small>
        
        {/* The Sleek Filter Dropdown */}
        <select 
            className="form-select form-select-sm border-0 bg-light text-secondary fw-semibold py-1 ps-2 pe-4 rounded-pill" 
            style={{ width: 'auto', fontSize: '0.75rem', cursor: 'pointer', boxShadow: 'none' }}
            value={spendFilter}
            onChange={(e) => handleSpendFilterChange(Number(e.target.value))}
            disabled={isUpdatingSpend}
        >
            <option value={1}>Last 1 Month</option>
            <option value={2}>Last 2 Months</option>
            <option value={3}>Last 3 Months</option>
            <option value={0}>All Time</option>
        </select>
    </div>

    <div className="d-flex align-items-center justify-content-md-end">
        {/* Subtle loading spinner when updating */}
        {isUpdatingSpend ? (
            <div className="spinner-border spinner-border-sm text-primary me-2 mb-1" role="status">
                <span className="visually-hidden">Loading...</span>
            </div>
        ) : null}
        
        <span className={`h3 fw-bold text-body-emphasis mb-0 ${isUpdatingSpend ? 'opacity-50' : ''}`} style={{ transition: 'opacity 0.2s' }}>
            {/* Make sure this maps to whatever you named the variable in your Java DTO */}
            ₹{Number(group.totalSpentTimeframe || group.totalSpent30Days || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
        </span>
    </div>
</div>

            </div>

            <div className="d-flex justify-content-between align-items-center mb-4">
                <h5 className="fw-bold mb-0 text-body-emphasis">Group Expenses</h5>
                <Button variant="primary" onClick={() => {
                    setExpenseToEdit(null); 
                    setIsExpenseModalOpen(true);
                }}>
                    <i className="bi bi-plus-lg me-1"></i> Add Expense
                </Button>
            </div>

            <div className="row">
                <div className="col-lg-12">
                    <ExpenseList 
                        expenses={expenses} 
                        onLoadMore={() => loadExpenses(expensePage + 1)}
                        hasMore={hasMoreExpenses}
                        loading={loadingExpenses}
                        onEdit={handleEditClick}
                        onDelete={handleDeleteClick}
                        onView={handleViewExpense} 
                    />
                </div>
            </div>
            
        </div>
    );
};

export default GroupDetails;