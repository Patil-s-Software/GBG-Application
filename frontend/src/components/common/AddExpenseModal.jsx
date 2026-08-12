// AddExpenseModal.jsx
import React, { useState, useEffect } from 'react';

import Modal from './Modal'; 

import GlassCard from './Modal/GlassCard';
import NeuInput from './Modal/NeuInput';
import NeuButton from './Modal/NeuButton';

import { useAuth } from '../../context/AuthContext';
import { Alert } from 'react-bootstrap';
import api from '../../services/api'; // Added for fetching config categories
import './AddExpenseModal.css';

const AddExpenseModal = ({ isOpen, onClose, group, onSubmit }) => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Dynamic Category Tree from backend (/api/config/init)
    const [categoryTree, setCategoryTree] = useState({});
    
    // Multi-Item / Mixed Bill State (Enables bulk split submission)
    // Each item represents a row with its own Main Category, Sub Category, and Amount
    const [expenseItems, setExpenseItems] = useState([
        { mainCategory: '', subCategory: '', amount: '', receiptItems: '' }
    ]);

    // Core Form State
    const [description, setDescription] = useState('');
    const [amount, setAmount] = useState('');
    const [payerId, setPayerId] = useState('');

    // Splitting Logic State
    const [involvedIds, setInvolvedIds] = useState([]);
    const [splitType, setSplitType] = useState('EQUAL'); 
    const [customSplits, setCustomSplits] = useState({}); 

    // Fetch dynamic categories on mount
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
        if (isOpen && group && user) {
            setError(null); 
            setPayerId(user.email || '');
            const allMemberIds = (group.members || []).map(m => m.email);
            setInvolvedIds(allMemberIds);
            
            setDescription('');
            setAmount('');
            setSplitType('EQUAL');
            setCustomSplits({});
            setExpenseItems([
                { mainCategory: '', subCategory: '', amount: '', receiptItems: '' }
            ]);
        }
    }, [isOpen, group, user]);

    // Handlers for Multi-Item Mixed Bills
    const handleItemChange = (index, field, value) => {
        const updatedItems = [...expenseItems];
        updatedItems[index][field] = value;
        
        // If they change main category, auto-reset subcategory to avoid invalid states
        if (field === 'mainCategory') {
            updatedItems[index]['subCategory'] = '';
        }
        
        setExpenseItems(updatedItems);
    };

    const addExpenseItemRow = () => {
        setExpenseItems([...expenseItems, { mainCategory: '', subCategory: '', amount: '', receiptItems: '' }]);
    };

    const removeExpenseItemRow = (index) => {
        if (expenseItems.length === 1) return;
        setExpenseItems(expenseItems.filter((_, i) => i !== index));
    };

    const toggleMember = (memberId) => {
        if (involvedIds.includes(memberId)) {
            setInvolvedIds(involvedIds.filter(id => id !== memberId));
            const newSplits = { ...customSplits };
            delete newSplits[memberId];
            setCustomSplits(newSplits);
        } else {
            setInvolvedIds([...involvedIds, memberId]);
        }
    };

    const handleSplitChange = (memberId, value) => {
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

            // FIXED: Changed 'email' to 'email: emailId'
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

        // Validate item rows sum up to total amount if multiple items exist
        if (expenseItems.length > 1) {
            const itemsSum = expenseItems.reduce((acc, item) => acc + (Number(item.amount) || 0), 0);
            if (Math.abs(itemsSum - Number(amount)) > 0.1) {
                return setError(`Sum of item amounts (₹${itemsSum}) must equal the total bill amount (₹${amount}).`);
            }
        }

        setLoading(true);
        try {
            const calculatedSplits = calculateFinalSplits();

            // Check if user added multiple breakdown rows -> Use Bulk API structure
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
                            email: s.emailId,
                            amount: Number(((Number(item.amount) * s.amount) / Number(amount)).toFixed(2))
                        }))
                    }))
                };
                await onSubmit(bulkPayload, true); // true flag for bulk
            } else {
                // Single Standard Expense
                const singleItem = expenseItems[0];
                await onSubmit({
                    description,
                    amount: Number(amount),
                    groupId: group.id,
                    payerEmail: payerId,
                    mainCategory: singleItem.mainCategory || 'MISCELLANEOUS',
                    subCategory: singleItem.subCategory || 'OTHER',
                    receiptItems: singleItem.receiptItems,
                    splits: calculatedSplits.map(s => ({ email: s.emailId, amount: s.amount }))
                }, false);
            }
            onClose();
        } catch (error) {
            console.error("Failed to add expense", error);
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
        <Modal isOpen={isOpen} onClose={onClose} title="Add New Expense">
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
                    />

                    {/* --- DYNAMIC HIERARCHICAL CATEGORY & ITEM SECTIONS --- */}
                    <div className="d-flex flex-column gap-3">
                        <div className="d-flex justify-content-between align-items-center">
                            <label className="text-uppercase fw-semibold mb-0" style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                                Categories & Breakdown
                            </label>
                            {expenseItems.length === 1 && (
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
                                    {/* Main Category Dropdown */}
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

                                    {/* Sub Category Dropdown (Cascading) */}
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
                                    <option key={member.email} value={member.email}>
                                        {member.email === user?.email ? "You" : (member.full_name || member.email)}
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
                                const isSelected = involvedIds.includes(member.email);
                                const displayName = member?.full_name ? member.full_name.split(' ')[0] : (member?.email?.split('@')[0] || 'User');
                                
                                return (
                                    <div key={member.email} className={`neu-member-card ${isSelected ? 'selected' : ''}`}>
                                        
                                        {/* TOP ROW: Identity & Checkbox */}
                                        <div 
                                            onClick={() => toggleMember(member.email)}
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
                                        
                                        {/* BOTTOM ROW: Stacked Input */}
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
                                                        value={customSplits[member.email] || ''}
                                                        onChange={(e) => handleSplitChange(member.email, e.target.value)}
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
                            <div className={`text-end fw-bold mt-3 ${getRemaining() !== '0.00' ? 'text-danger' : 'text-success'}`} style={{ fontSize: '0.85rem' }}>
                                {splitType === 'PERCENT' ? `${getRemaining()}% remaining` : `₹ ${getRemaining()} remaining`}
                            </div>
                        )}
                    </div>

                    {/* Footer Actions */}
                    <div className="d-flex justify-content-end gap-3 pt-3 mt-2" style={{ borderTop: '1px solid var(--glass-border)' }}>
                        <NeuButton type="button" onClick={onClose}>Cancel</NeuButton>
                        <NeuButton type="submit" variant="primary" isLoading={loading}>Save Expense</NeuButton>
                    </div>
                </form>
            </GlassCard>
        </Modal>
    );
};

export default AddExpenseModal;