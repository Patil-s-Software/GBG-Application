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
                                        <div 
                                            onClick={() => toggleMember(member.email)}
                                            className="d-flex align-items-center gap-3 flex-grow-1"
                                            style={{ cursor: 'pointer' }}
                                        >
                                            <div className={`checkbox-custom ${isSelected ? 'checked' : ''}`}></div>
                                            <div className="d-flex flex-column">
                                                <span className="fw-semibold" style={{ color: 'var(--text-primary)' }}>
                                                    {member.full_name.split(' ')[0]}
                                                </span>
                                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                                    {member.email}
                                                </span>
                                            </div>
                                        </div>
                                        
                                        {isSelected && splitType === 'EQUAL' && amount && (
                                            <span style={{ color: 'var(--text-muted)', fontWeight: '500' }}>
                                                ~{(amount / involvedIds.length).toFixed(2)}
                                            </span>
                                        )}
                                        
                                        {isSelected && splitType !== 'EQUAL' && (
                                            <div className="neu-input-container" style={{ width: '100px', padding: '0 8px' }}>
                                                <input 
                                                    type="number"
                                                    className="neu-input-field text-end"
                                                    style={{ padding: '6px' }}
                                                    placeholder="0"
                                                    value={customSplits[member.email] || ''}
                                                    onChange={(e) => handleSplitChange(member.email, e.target.value)}
                                                />
                                                <span style={{ color: 'var(--text-muted)', marginLeft: '4px' }}>
                                                    {splitType === 'PERCENT' ? '%' : '₹'}
                                                </span>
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