// AddExpenseModal.jsx
import React, { useState, useEffect } from 'react';
import Modal from './Modal'; 
import GlassCard from './Modal/GlassCard';
import NeuInput from './Modal/NeuInput';
import NeuButton from './Modal/NeuButton';

import { useAuth } from '../../context/AuthContext';
import { Alert } from 'react-bootstrap';
import api from '../../services/api'; 
import { getExpenseDetails } from '../../services/expenseService'; 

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

    // --- UPDATED & BULLETPROOF POPULATION LOGIC ---
    useEffect(() => {
        const loadExpenseData = async () => {
            if (!isOpen || !group || !user) return;
            setError(null);

            if (expenseToEdit) {
                try {
                    // Fetch full data
                    const fullExpense = await getExpenseDetails(expenseToEdit.id);
                    
                    setDescription(fullExpense.description || '');
                    setAmount(fullExpense.amount ? fullExpense.amount.toString() : '');
                    
                    // --- 1. Bulletproof Payer Matching ---
                    // If backend gives email, use it. Otherwise, try to find the member by their name.
                    if (fullExpense.payerEmail) {
                        setPayerId(fullExpense.payerEmail.toLowerCase());
                    } else if (fullExpense.payerName) {
                        const matchedMember = (group.members || []).find(m => m.full_name === fullExpense.payerName);
                        setPayerId(matchedMember ? matchedMember.email.toLowerCase() : user.email.toLowerCase());
                    } else {
                        setPayerId(user.email.toLowerCase());
                    }

                    // Populate Breakdown rows
                    setExpenseItems([{
                        mainCategory: fullExpense.mainCategory || 'MISCELLANEOUS',
                        subCategory: fullExpense.subCategory || 'OTHER',
                        amount: fullExpense.amount ? fullExpense.amount.toString() : '',
                        receiptItems: fullExpense.receiptItems || ''
                    }]);

                    // --- 2. Bulletproof Split Matching (Case Insensitive) ---
                    const splitsToUse = fullExpense.splits || expenseToEdit.splits || [];
                    
                    if (splitsToUse && splitsToUse.length > 0) {
                        // Extract emails safely and convert to lowercase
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
                        // Safe fallback if splits are entirely missing
                        setInvolvedIds((group.members || []).map(m => m.email.toLowerCase()));
                        setSplitType('EQUAL');
                        setCustomSplits({});
                    }
                } catch (err) {
                    console.error("Failed to load expense details for editing", err);
                    setError("Failed to load full expense details. Make sure your API is returning the splits correctly.");
                }
            } else {
                // CREATE MODE: Reset form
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

    // Handlers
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

                    <NeuInput 
                        label="What was this for?" 
                        placeholder="e.g. Dmart Monthly Grocery Bill" 
                        value={description} 
                        onChange={(e) => setDescription(e.target.value)}
                        required
                    />

                    <NeuInput 
                        label="Total Amount" 
                        prefix="₹"
                        type="number" 
                        placeholder="0.00"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        required
                        min="1"
                        step="any"
                    />

                    <div className="d-flex flex-column gap-3">
                        <div className="d-flex justify-content-between align-items-center">
                            <label className="text-uppercase fw-semibold mb-0" style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                                Categories & Breakdown
                            </label>
                            {expenseItems.length === 1 && !expenseToEdit && (
                                <button type="button" className="btn btn-sm btn-outline-primary rounded-pill px-3" onClick={addExpenseItemRow}>
                                    <i className="bi bi-plus-lg me-1"></i> Split into Categories
                                </button>
                            )}
                        </div>

                        {expenseItems.map((item, index) => (
                            <div key={index} className="p-3 border rounded bg-light-subtle d-flex flex-column gap-3 position-relative">
                                {expenseItems.length > 1 && (
                                    <button 
                                        type="button" 
                                        className="btn-close position-absolute top-0 end-0 m-2" 
                                        onClick={() => removeExpenseItemRow(index)}
                                    ></button>
                                )}

                                <div className="row g-2">
                                    <div className="col-md-6">
                                        <label className="form-label small text-muted">Main Category</label>
                                        <select 
                                            className="form-select form-select-sm"
                                            value={item.mainCategory}
                                            onChange={(e) => handleItemChange(index, 'mainCategory', e.target.value)}
                                            required
                                        >
                                            <option value="">Select Main Category...</option>
                                            {mainCategoryKeys.map(mainCat => (
                                                <option key={mainCat} value={mainCat}>
                                                    {mainCat.replace(/_/g, ' ')}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="col-md-6">
                                        <label className="form-label small text-muted">Sub Category</label>
                                        <select 
                                            className="form-select form-select-sm"
                                            value={item.subCategory}
                                            onChange={(e) => handleItemChange(index, 'subCategory', e.target.value)}
                                            disabled={!item.mainCategory}
                                            required
                                        >
                                            <option value="">Select Sub Category...</option>
                                            {item.mainCategory && categoryTree[item.mainCategory]?.map(subCat => (
                                                <option key={subCat} value={subCat}>
                                                    {subCat.replace(/_/g, ' ')}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                {expenseItems.length > 1 && (
                                    <div className="row g-2">
                                        <div className="col-md-6">
                                            <label className="form-label small text-muted">Item Amount (₹)</label>
                                            <input 
                                                type="number"
                                                className="form-control form-control-sm"
                                                placeholder="0.00"
                                                value={item.amount}
                                                onChange={(e) => handleItemChange(index, 'amount', e.target.value)}
                                                required
                                                step="any"
                                            />
                                        </div>
                                    </div>
                                )}

                                <input 
                                    type="text"
                                    className="form-control form-control-sm"
                                    placeholder="Receipt items notes (e.g. Aata, Rice, Soap)"
                                    value={item.receiptItems}
                                    onChange={(e) => handleItemChange(index, 'receiptItems', e.target.value)}
                                />
                            </div>
                        ))}
                    </div>

                    {/* Paid By */}
                    <div className="d-flex flex-column gap-2">
                        <label className="text-uppercase fw-semibold" style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                            Paid By
                        </label>
                        <div className="neu-input-container">
                            <select 
                                className="neu-input-field"
                                value={payerId}
                                onChange={(e) => setPayerId(e.target.value)}
                            >
                                {(group.members || []).map(member => (
                                    <option key={member.email} value={member.email.toLowerCase()}>
                                        {member.email.toLowerCase() === user?.email?.toLowerCase() ? "You" : (member.full_name || member.email)}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Split Logic Section */}
                    <div>
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <label className="text-uppercase fw-semibold mb-0" style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                                Split Details
                            </label>
                            <div className="neu-toggle-group">
                                <button type="button" className={`neu-toggle-btn ${splitType === 'EQUAL' ? 'active' : ''}`} onClick={() => setSplitType('EQUAL')}>= Equal</button>
                                <button type="button" className={`neu-toggle-btn ${splitType === 'PERCENT' ? 'active' : ''}`} onClick={() => setSplitType('PERCENT')}>% Percent</button>
                                <button type="button" className={`neu-toggle-btn ${splitType === 'EXACT' ? 'active' : ''}`} onClick={() => setSplitType('EXACT')}>1.23 Exact</button>
                            </div>
                        </div>

                        <div className="d-flex flex-column gap-3">
                            {(group.members || []).map(member => {
                                const memberEmail = (member.email || '').toLowerCase();
                                const isSelected = involvedIds.includes(memberEmail);
                                const displayName = member?.full_name ? member.full_name.split(' ')[0] : (member?.email?.split('@')[0] || 'User');
                                
                                return (
                                    <div key={member.email} className={`neu-member-card ${isSelected ? 'selected' : ''}`}>
                                        
                                        <div 
                                            onClick={() => toggleMember(memberEmail)}
                                            className="d-flex align-items-center justify-content-between w-100"
                                            style={{ cursor: 'pointer' }}
                                        >
                                            <div className="d-flex align-items-center gap-3 overflow-hidden pe-2">
                                                <div className={`checkbox-custom flex-shrink-0 ${isSelected ? 'checked' : ''}`}></div>
                                                <div className="d-flex flex-column overflow-hidden">
                                                    <span className="fw-semibold text-truncate" style={{ color: 'var(--text-primary)' }}>
                                                        {displayName}
                                                    </span>
                                                    <span className="text-truncate" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                                        {member.email}
                                                    </span>
                                                </div>
                                            </div>

                                            {isSelected && splitType === 'EQUAL' && amount && (
                                                <span className="flex-shrink-0 text-end" style={{ color: 'var(--text-muted)', fontWeight: '500' }}>
                                                    ~{(amount / involvedIds.length).toFixed(2)}
                                                </span>
                                            )}
                                        </div>
                                        
                                        {isSelected && splitType !== 'EQUAL' && (
                                            <div 
                                                className="mt-3 pt-3 d-flex align-items-center justify-content-between" 
                                                style={{ borderTop: '1px solid rgba(49, 130, 206, 0.15)' }}
                                            >
                                                <span className="fw-semibold" style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                                                    {splitType === 'PERCENT' ? 'Split Percentage' : 'Exact Amount'}
                                                </span>
                                                
                                                <div className="neu-input-container bg-white shadow-sm d-flex align-items-center" style={{ width: '130px', padding: '6px 12px', borderRadius: '10px' }}>
                                                    {splitType === 'EXACT' && (
                                                        <span className="fw-bold me-1" style={{ color: 'var(--text-muted)' }}>₹</span>
                                                    )}
                                                    <input 
                                                        type="number"
                                                        className="neu-input-field w-100 text-end fw-bold"
                                                        style={{ padding: '0', fontSize: '1.05rem', color: 'var(--text-primary)' }}
                                                        placeholder="0"
                                                        value={customSplits[memberEmail] || ''}
                                                        onChange={(e) => handleSplitChange(memberEmail, e.target.value)}
                                                        step="any"
                                                    />
                                                    {splitType === 'PERCENT' && (
                                                        <span className="fw-bold ms-1" style={{ color: 'var(--text-muted)' }}>%</span>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        {splitType !== 'EQUAL' && (
                            <div className={`text-end fw-bold mt-3 ${getRemaining() !== '0.00' && getRemaining() !== '-0.00' && getRemaining() !== 0 ? 'text-danger' : 'text-success'}`} style={{ fontSize: '0.85rem' }}>
                                {splitType === 'PERCENT' ? `${getRemaining()}% remaining` : `₹ ${getRemaining()} remaining`}
                            </div>
                        )}
                    </div>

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