import React, { useState, useEffect } from 'react';
import Modal from './Modal'; 
import GlassCard from './Modal/GlassCard';
import NeuButton from './Modal/NeuButton';
import { Alert } from 'react-bootstrap';

// Context & Services
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api'; 
import { getExpenseDetails } from '../../services/expenseService'; 

// Sub-components
import ExpenseBasicDetails from './ExpenseBasicDetails';
import ExpenseCategoryBreakdown from './ExpenseCategoryBreakdown';
import ExpenseSplitSection from './ExpenseSplitSection';

import './AddExpenseModal.css';

const AddExpenseModal = ({ isOpen, onClose, group, onSubmit, expenseToEdit }) => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const [categoryTree, setCategoryTree] = useState({});
    
    // Core Form State
    const [description, setDescription] = useState('');
    const [amount, setAmount] = useState('');
    const [payerId, setPayerId] = useState('');
    
    // Category State 
    const [mainCategory, setMainCategory] = useState('');
    const [subCategory, setSubCategory] = useState('');
    const [receiptItems, setReceiptItems] = useState('');

    // Splitting Logic State
    const [involvedIds, setInvolvedIds] = useState([]);
    const [splitType, setSplitType] = useState('EQUAL'); 
    const [customSplits, setCustomSplits] = useState({}); 

    useEffect(() => {
        const fetchConfigCategories = async () => {
            try {
                const res = await api.get('/api/config/init');
                if (res.data && res.data.expenseCategories) {
                    setCategoryTree(res.data.expenseCategories);
                }
            } catch (err) {
                console.error("Failed to load app configuration categories", err);
            }
        };
        fetchConfigCategories();
    }, []);

    useEffect(() => {
        const loadExpenseData = async () => {
            if (!isOpen || !group || !user) return;
            setError(null);

            if (expenseToEdit) {
                try {
                    const fullExpense = await getExpenseDetails(expenseToEdit.id);
                    
                    setDescription(fullExpense.description || '');
                    setAmount(fullExpense.amount ? fullExpense.amount.toString() : '');
                    
                    if (fullExpense.payerEmail) {
                        setPayerId(fullExpense.payerEmail.toLowerCase());
                    } else if (fullExpense.payerName) {
                        const matchedMember = (group.members || []).find(m => m.full_name === fullExpense.payerName);
                        setPayerId(matchedMember ? matchedMember.email.toLowerCase() : user.email.toLowerCase());
                    } else {
                        setPayerId(user.email.toLowerCase());
                    }

                    // Populate simple category state
                    setMainCategory(fullExpense.mainCategory || 'MISCELLANEOUS');
                    setSubCategory(fullExpense.subCategory || 'OTHER');
                    setReceiptItems(fullExpense.receiptItems || '');

                    const splitsToUse = fullExpense.splits || expenseToEdit.splits || [];
                    
                    if (splitsToUse && splitsToUse.length > 0) {
                        const splitEmails = [];
                        const initialSplits = {};
                        
                        splitsToUse.forEach(s => {
                            // 1. Try to get email if backend provides it
                            let emailKey = (s.email || s.userEmail || '').toLowerCase();
                            
                            // 2. If no email, find the user in group.members by userId or userName
                            if (!emailKey) {
                                const matchedMember = (group.members || []).find(m => 
                                    (s.userId && m.userId === s.userId) || 
                                    (s.userName && (m.name === s.userName || m.full_name === s.userName))
                                );
                                
                                if (matchedMember && matchedMember.email) {
                                    emailKey = matchedMember.email.toLowerCase();
                                }
                            }
                            
                            // 3. Fallback for deleted users (so the UI doesn't break)
                            if (!emailKey && s.userName) {
                                emailKey = s.userName.replace(/\s+/g, '').toLowerCase() + '@former.member';
                            }
                            
                            // Apply to state variables
                            if (emailKey) {
                                splitEmails.push(emailKey);
                                initialSplits[emailKey] = s.amount;
                            }
                        });
                        
                        setInvolvedIds(splitEmails);
                        setCustomSplits(initialSplits);
                        
                        // Smart UX: Check if the backend amounts are perfectly equal
                        const isActuallyEqual = splitEmails.every(email => 
                            Math.abs(initialSplits[email] - (fullExpense.amount / splitEmails.length)) < 0.1
                        );
                        
                        setSplitType(isActuallyEqual ? 'EQUAL' : 'EXACT'); 
                    } else {
                        setInvolvedIds((group.members || []).map(m => m.email.toLowerCase()));
                        setSplitType('EQUAL');
                        setCustomSplits({});
                    }
                } catch (err) {
                    console.error(err);
                    setError("Failed to load full expense details. Make sure your API is returning the splits correctly.");
                }
            } else {
                // RESET Form for New Expense
                setPayerId(user.email ? user.email.toLowerCase() : '');
                setInvolvedIds((group.members || []).map(m => m.email.toLowerCase()));
                setDescription('');
                setAmount('');
                setSplitType('EQUAL');
                setCustomSplits({});
                setMainCategory('');
                setSubCategory('');
                setReceiptItems('');
            }
        };
        loadExpenseData();
    }, [isOpen, expenseToEdit, group, user]);

    const toggleMember = (memberEmailRaw) => {
        const memberId = memberEmailRaw.toLowerCase();
        if (involvedIds.includes(memberId)) {
            setInvolvedIds(involvedIds.filter(id => id !== memberId));
            const newSplits = { ...customSplits };
            delete newSplits[memberId];
            setCustomSplits(newSplits);
        } else {
            setInvolvedIds([...involvedIds, memberId]);
        }
    };

    const handleSplitChange = (memberEmailRaw, value) => {
        const memberId = memberEmailRaw.toLowerCase();
        setCustomSplits({
            ...customSplits,
            [memberId]: value
        });
    };

    const calculateFinalSplits = () => {
        const totalAmount = Number(amount);
        const count = involvedIds.length;
        let finalSplits = [];
        let currentSum = 0;

        involvedIds.forEach((emailId) => {
            let userAmount = 0;
            if (splitType === 'EQUAL') {
                userAmount = Math.floor((totalAmount / count) * 100) / 100;
            } else if (splitType === 'PERCENT') {
                const percent = Number(customSplits[emailId] || 0);
                userAmount = Math.floor(((totalAmount * percent) / 100) * 100) / 100;
            } else {
                userAmount = Number(customSplits[emailId] || 0);
            }
            finalSplits.push({ email: emailId, amount: userAmount });
            currentSum += userAmount;
        });

        // Distribute rounding difference to the first person
        if (splitType === 'EQUAL' || splitType === 'PERCENT') {
            const difference = Number((totalAmount - currentSum).toFixed(2));
            if (Math.abs(difference) > 0 && finalSplits.length > 0) {
                finalSplits[0].amount = Number((finalSplits[0].amount + difference).toFixed(2));
            }
        }
        return finalSplits;
    };
    
    const validateSplits = () => {
        if (splitType === 'EQUAL') return true;
        const totalInput = involvedIds.reduce((sum, id) => sum + (Number(customSplits[id]) || 0), 0);
        
        if (splitType === 'PERCENT' && Math.abs(totalInput - 100) > 0.1) {
            setError(`Total percentage is ${totalInput}%. It must be exactly 100%.`);
            return false;
        }
        if (splitType === 'EXACT' && Math.abs(totalInput - Number(amount)) > 0.1) {
            setError(`Total split amount is ${totalInput}. It must equal ₹${amount}.`);
            return false;
        }
        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!amount || Number(amount) <= 0) return setError("Please enter a valid total amount");
        if (involvedIds.length === 0) return setError("Select at least one person to split with");
        if (!validateSplits()) return;

        setLoading(true);
        try {
            const calculatedSplits = calculateFinalSplits();

            // Payload matches the backend DTO requirements
            await onSubmit({
                description,
                amount: Number(amount),
                groupId: group.id,
                payerEmail: payerId,
                mainCategory: mainCategory || 'MISCELLANEOUS',
                subCategory: subCategory || 'OTHER',
                receiptItems: receiptItems,
                splits: calculatedSplits.map(s => ({ 
                    email: s.email,
                    amount: s.amount 
                }))
            });
            
        } catch (error) {
            console.error("Failed to save expense", error);
        } finally {
            setLoading(false);
        }
    };

    const getRemaining = () => {
        const currentSum = involvedIds.reduce((sum, id) => sum + (Number(customSplits[id]) || 0), 0);
        if (splitType === 'PERCENT') return (100 - currentSum).toFixed(2);
        if (splitType === 'EXACT') return (Number(amount) - currentSum).toFixed(2);
        return 0;
    };

    if (!group) return null;

    const mainCategoryKeys = Object.keys(categoryTree);

    // Safeguard for historical ghost members during edit
    const historicalPayer = expenseToEdit && payerId && !(group.members || []).find(m => m.email.toLowerCase() === payerId) 
        ? { email: payerId, full_name: payerId.includes('@former') ? payerId.split('@')[0] : "Former Member" } 
        : null;

    const historicalSplitUsers = involvedIds
        .filter(id => !(group.members || []).find(m => m.email.toLowerCase() === id))
        .map(id => ({ 
            email: id, 
            full_name: id.includes('@former') ? id.split('@')[0] : "Former Member" 
        }));

    const displayMembers = [
        ...(group.members || []),
        ...(historicalPayer ? [historicalPayer] : []),
        ...historicalSplitUsers
    ].filter((v, i, a) => a.findIndex(t => (t.email.toLowerCase() === v.email.toLowerCase())) === i);

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={expenseToEdit ? "Edit Expense" : "Add New Expense"}>
            <GlassCard padding="p-2">
                <form onSubmit={handleSubmit} className="d-flex flex-column gap-4">
                    
                    {error && (
                        <Alert variant="danger" dismissible onClose={() => setError(null)}>
                            {error}
                        </Alert>
                    )}

                    <ExpenseBasicDetails 
                        description={description} 
                        setDescription={setDescription} 
                        amount={amount} 
                        setAmount={setAmount} 
                    />

                    <ExpenseCategoryBreakdown 
                        mainCategory={mainCategory}
                        setMainCategory={setMainCategory}
                        subCategory={subCategory}
                        setSubCategory={setSubCategory}
                        receiptItems={receiptItems}
                        setReceiptItems={setReceiptItems}
                        categoryTree={categoryTree} 
                        mainCategoryKeys={mainCategoryKeys} 
                    />

                    <ExpenseSplitSection 
                        groupMembers={displayMembers}
                        userEmail={user?.email}
                        payerId={payerId}
                        setPayerId={setPayerId}
                        splitType={splitType}
                        setSplitType={setSplitType}
                        involvedIds={involvedIds}
                        toggleMember={toggleMember}
                        amount={amount}
                        customSplits={customSplits}
                        handleSplitChange={handleSplitChange}
                        getRemaining={getRemaining}
                    />

                    <div className="d-flex justify-content-end gap-3 pt-3 mt-2" style={{ borderTop: '1px solid var(--glass-border)' }}>
                        <NeuButton type="button" variant="default" onClick={onClose}>Cancel</NeuButton>
                        <NeuButton type="submit" variant="primary" isLoading={loading}>
                            {expenseToEdit ? "Update Expense" : "Save Expense"}
                        </NeuButton>
                    </div>
                </form>
            </GlassCard>
        </Modal>
    );
};

export default AddExpenseModal;