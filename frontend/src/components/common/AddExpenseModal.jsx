// AddExpenseModal.jsx
import React, { useState, useEffect } from 'react';

import Modal from './Modal'; // This is your Modal.jsx file

// Point these to the folder you just created
import GlassCard from './Modal/GlassCard';
import NeuInput from './Modal/NeuInput';
import NeuButton from './Modal/NeuButton';

import { useAuth } from '../../context/AuthContext';
import { Alert } from 'react-bootstrap';
import './AddExpenseModal.css';

const AddExpenseModal = ({ isOpen, onClose, group, onSubmit }) => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Core Form State
    const [description, setDescription] = useState('');
    const [amount, setAmount] = useState('');
    const [payerId, setPayerId] = useState('');
    const [category, setCategory] = useState('Food');

    // Splitting Logic State
    const [involvedIds, setInvolvedIds] = useState([]);
    const [splitType, setSplitType] = useState('EQUAL'); 
    const [customSplits, setCustomSplits] = useState({}); 

    const EXPENSE_CATEGORIES = [
        { id: 'Food', icon: '🍔', label: 'Food' },
        { id: 'Travel', icon: '🚕', label: 'Travel' },
        { id: 'Entertainment', icon: '🎬', label: 'Fun' },
        { id: 'Shopping', icon: '🛍️', label: 'Shop' },
        { id: 'Rent', icon: '🏠', label: 'Rent' },
        { id: 'Other', icon: '📄', label: 'Other' }
    ];

    useEffect(() => {
        if (isOpen && group && user) {
            setError(null); 
            setPayerId(user.email || '');
            const allMemberIds = group.members.map(m => m.email);
            setInvolvedIds(allMemberIds);
            
            setDescription('');
            setAmount('');
            setSplitType('EQUAL');
            setCustomSplits({});
        }
    }, [isOpen, group, user]);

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

    // --- Core Logic Unchanged ---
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

            finalSplits.push({ emailId, amount: userAmount });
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
        if (!amount || Number(amount) <= 0) return setError("Please enter a valid amount");
        if (involvedIds.length === 0) return setError("Select at least one person to split with");
        if (!validateSplits()) return;

        setLoading(true);
        try {
            const calculatedSplits = calculateFinalSplits();
            await onSubmit({
                description,
                amount: Number(amount),
                groupId: group.id,
                payerEmail: payerId,
                splitType: splitType,
                category: category,
                splits: calculatedSplits 
            });
            onClose();
        } catch (error) {
            console.error("Failed to add expense", error);
        } finally {
            setLoading(false);
        }
    };
    // --- End Core Logic ---

    const getRemaining = () => {
        const currentSum = involvedIds.reduce((sum, id) => sum + (Number(customSplits[id]) || 0), 0);
        if (splitType === 'PERCENT') return (100 - currentSum).toFixed(2);
        if (splitType === 'EXACT') return (Number(amount) - currentSum).toFixed(2);
        return 0;
    };

    if (!group) return null;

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
                        placeholder="e.g. Dinner at McD" 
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

                    {/* Category Selection */}
                    <div className="d-flex flex-column gap-2">
                        <label className="text-uppercase fw-semibold" style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                            Category
                        </label>
                        <div className="scroll-container hide-scrollbar">
                            {EXPENSE_CATEGORIES.map((cat) => (
                                <button
                                    key={cat.id}
                                    type="button"
                                    onClick={() => setCategory(cat.id)}
                                    className={`neu-pill ${category === cat.id ? 'active' : ''}`}
                                >
                                    <span>{cat.icon}</span>
                                    <span>{cat.label}</span>
                                </button>
                            ))}
                        </div>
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
                                {group.members.map(member => (
                                    <option key={member.email} value={member.email}>
                                        {member.email === user?.email ? "You" : member.full_name}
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
                            {group.members.map(member => {
                                const isSelected = involvedIds.includes(member.email);
                                return (
                                    <div key={member.email} className={`neu-member-card ${isSelected ? 'selected' : ''}`}>
                                        
                                        {/* --- TOP ROW: Identity & Checkbox --- */}
                                        <div 
                                            onClick={() => toggleMember(member.email)}
                                            className="d-flex align-items-center justify-content-between w-100"
                                            style={{ cursor: 'pointer' }}
                                        >
                                            {/* Left side: Checkbox + Name + Email */}
                                            <div className="d-flex align-items-center gap-3 overflow-hidden pe-2">
                                                <div className={`checkbox-custom flex-shrink-0 ${isSelected ? 'checked' : ''}`}></div>
                                                <div className="d-flex flex-column overflow-hidden">
                                                    <span className="fw-semibold text-truncate" style={{ color: 'var(--text-primary)' }}>
                                                        {member.full_name.split(' ')[0]}
                                                    </span>
                                                    {/* Added text-truncate here so long emails get "..." instead of pushing layout */}
                                                    <span className="text-truncate" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                                        {member.email}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Right side: Equal Split Amount (Only shows if EQUAL is selected) */}
                                            {isSelected && splitType === 'EQUAL' && amount && (
                                                <span className="flex-shrink-0 text-end" style={{ color: 'var(--text-muted)', fontWeight: '500' }}>
                                                    ~{(amount / involvedIds.length).toFixed(2)}
                                                </span>
                                            )}
                                        </div>
                                        
                                        {/* --- BOTTOM ROW: Stacked Input (Only shows if PERCENT or EXACT is selected) --- */}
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