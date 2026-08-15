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
    const [expenseItems, setExpenseItems] = useState([
        { mainCategory: '', subCategory: '', amount: '', receiptItems: '' }
    ]);

    const [description, setDescription] = useState('');
    const [amount, setAmount] = useState('');
    const [payerId, setPayerId] = useState('');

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

                    setExpenseItems([{
                        mainCategory: fullExpense.mainCategory || 'MISCELLANEOUS',
                        subCategory: fullExpense.subCategory || 'OTHER',
                        amount: fullExpense.amount ? fullExpense.amount.toString() : '',
                        receiptItems: fullExpense.receiptItems || ''
                    }]);

                    const splitsToUse = fullExpense.splits || expenseToEdit.splits || [];
                    
                    if (splitsToUse && splitsToUse.length > 0) {
                        const splitEmails = splitsToUse
                            .map(s => (s.email || s.userEmail || '').toLowerCase())
                            .filter(email => email !== '');
                            
                        setInvolvedIds(splitEmails);
                        
                        const initialSplits = {};
                        splitsToUse.forEach(s => {
                            const key = (s.email || s.userEmail || '').toLowerCase();
                            if(key) initialSplits[key] = s.amount;
                        });
                        
                        setCustomSplits(initialSplits);
                        setSplitType('EXACT'); 
                    } else {
                        setInvolvedIds((group.members || []).map(m => m.email.toLowerCase()));
                        setSplitType('EQUAL');
                        setCustomSplits({});
                    }
                } catch (err) {
                    setError("Failed to load full expense details. Make sure your API is returning the splits correctly.");
                }
            } else {
                setPayerId(user.email ? user.email.toLowerCase() : '');
                setInvolvedIds((group.members || []).map(m => m.email.toLowerCase()));
                setDescription('');
                setAmount('');
                setSplitType('EQUAL');
                setCustomSplits({});
                setExpenseItems([{ mainCategory: '', subCategory: '', amount: '', receiptItems: '' }]);
            }
        };
        loadExpenseData();
    }, [isOpen, expenseToEdit, group, user]);

    const handleItemChange = (index, field, value) => {
        const updatedItems = [...expenseItems];
        updatedItems[index][field] = value;
        if (field === 'mainCategory') updatedItems[index]['subCategory'] = '';
        setExpenseItems(updatedItems);
    };

    const addExpenseItemRow = () => {
        setExpenseItems([...expenseItems, { mainCategory: '', subCategory: '', amount: '', receiptItems: '' }]);
    };

    const removeExpenseItemRow = (index) => {
        if (expenseItems.length === 1) return;
        setExpenseItems(expenseItems.filter((_, i) => i !== index));
    };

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

        if (expenseItems.length > 1) {
            const itemsSum = expenseItems.reduce((acc, item) => acc + (Number(item.amount) || 0), 0);
            if (Math.abs(itemsSum - Number(amount)) > 0.1) {
                return setError(`Sum of item amounts (₹${itemsSum}) must equal the total bill amount (₹${amount}).`);
            }
        }

        setLoading(true);
        try {
            const calculatedSplits = calculateFinalSplits();

            if (expenseItems.length > 1) {
                const bulkPayload = {
                    expenses: expenseItems.map(item => ({
                        description: `${description} - ${item.subCategory.replace(/_/g, ' ')}`,
                        amount: Number(item.amount),
                        groupId: group.id,
                        payerEmail: payerId,
                        mainCategory: item.mainCategory,
                        subCategory: item.subCategory,
                        receiptItems: item.receiptItems,
                        splits: calculatedSplits.map(s => ({
                            email: s.email,
                            amount: Number(((Number(item.amount) * s.amount) / Number(amount)).toFixed(2))
                        }))
                    }))
                };
                await onSubmit(bulkPayload, true); 
            } else {
                const singleItem = expenseItems[0];
                await onSubmit({
                    description,
                    amount: Number(amount),
                    groupId: group.id,
                    payerEmail: payerId,
                    mainCategory: singleItem.mainCategory || 'MISCELLANEOUS',
                    subCategory: singleItem.subCategory || 'OTHER',
                    receiptItems: singleItem.receiptItems,
                    splits: calculatedSplits.map(s => ({ 
                        email: s.email,
                        amount: s.amount 
                    }))
                }, false);
            }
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
                        expenseItems={expenseItems} 
                        handleItemChange={handleItemChange} 
                        addExpenseItemRow={addExpenseItemRow} 
                        removeExpenseItemRow={removeExpenseItemRow} 
                        categoryTree={categoryTree} 
                        mainCategoryKeys={mainCategoryKeys} 
                        expenseToEdit={expenseToEdit} 
                    />

                    <ExpenseSplitSection 
                        groupMembers={group.members || []}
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