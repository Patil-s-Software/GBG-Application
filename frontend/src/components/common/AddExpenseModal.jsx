import React, { useState, useEffect } from 'react';
import Modal from './Modal';
import InputField from './InputField';
import Button from './Button';
import { useAuth } from '../../context/AuthContext';
import { Alert } from 'react-bootstrap';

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
            setError(null); // ⭐ reset
            setPayerId(user.email || '');
            const allMemberIds = group.members.map(m => m.email);
            setInvolvedIds(allMemberIds);
            
            // Reset fields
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

    // --- NEW LOGIC START: Calculate exact money for everyone ---
    const calculateFinalSplits = () => {
        const totalAmount = Number(amount);
        const count = involvedIds.length;
        let finalSplits = [];
        let currentSum = 0;

        involvedIds.forEach((emailId, index) => {
            let userAmount = 0;

            if (splitType === 'EQUAL') {
                // Divide and truncate to 2 decimals
                userAmount = Math.floor((totalAmount / count) * 100) / 100;
            } else if (splitType === 'PERCENT') {
                const percent = Number(customSplits[emailId] || 0);
                userAmount = Math.floor(((totalAmount * percent) / 100) * 100) / 100;
            } else {
                // EXACT
                userAmount = Number(customSplits[emailId] || 0);
            }

            finalSplits.push({ emailId, amount: userAmount });
            currentSum += userAmount;
        });

        // FIX ROUNDING ISSUES (The "Penny Problem")
        // Example: 100 / 3 = 33.33 + 33.33 + 33.33 = 99.99 (Missing 0.01)
        // We add the difference to the first person (or the payer)
        if (splitType === 'EQUAL' || splitType === 'PERCENT') {
            const difference = Number((totalAmount - currentSum).toFixed(2));
            if (Math.abs(difference) > 0 && finalSplits.length > 0) {
                // Add the pennies to the first person in the list
                finalSplits[0].amount = Number((finalSplits[0].amount + difference).toFixed(2));
            }
        }

        return finalSplits;
    };
    // --- NEW LOGIC END ---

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
            // 1. Calculate the exact map
            const calculatedSplits = calculateFinalSplits();
            
            // 2. Submit to Backend
            await onSubmit({
                description,
                amount: Number(amount),
                groupId: group.id,
                payerEmail: payerId,
                splitType: splitType,
                category: category,
                // SENDING EXACT AMOUNTS NOW:
                splits: calculatedSplits 
                // Result: [{ userId: 101, amount: 33.34 }, { userId: 102, amount: 33.33 }, ...]
            });
            onClose();
        } catch (error) {
            console.error("Failed to add expense", error);
        } finally {
            setLoading(false);
        }
    };

    // Helper for UI Feedback text
    const getRemaining = () => {
        const currentSum = involvedIds.reduce((sum, id) => sum + (Number(customSplits[id]) || 0), 0);
        if (splitType === 'PERCENT') return (100 - currentSum).toFixed(2);
        if (splitType === 'EXACT') return (Number(amount) - currentSum).toFixed(2);
        return 0;
    };

    if (!group) return null;

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Add New Expense">
            <form onSubmit={handleSubmit}>
                
                {/* ⭐ ERROR ALERT */}
                {error && (
                    <Alert variant="danger" dismissible onClose={() => setError(null)}>
                        {error}
                    </Alert>
                )}

                {/* 1. Description */}
                <div className="mb-3">
                    <InputField 
                        label="Description" 
                        placeholder="e.g. Dinner at McD" 
                        value={description} 
                        onChange={(e) => setDescription(e.target.value)}
                        required
                    />
                </div>

                {/* 2. Amount & Currency */}
                <div className="mb-3">
                    <label className="form-label">Amount</label>
                    <div className="input-group">
                        <span className="input-group-text">₹</span>
                        <input 
                            type="number" 
                            className="form-control" 
                            placeholder="0.00"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            required
                            min="1"
                        />
                    </div>
                </div>

                {/* 3. Category Selection */}
                <div className="mb-3">
                    <label className="form-label mb-2">Category</label>
                    <div className="d-flex gap-2 overflow-auto pb-1" style={{ scrollbarWidth: 'none' }}>
                        {EXPENSE_CATEGORIES.map((cat) => (
                            <button
                                key={cat.id}
                                type="button"
                                onClick={() => setCategory(cat.id)}
                                className={`btn btn-sm d-flex align-items-center gap-1 flex-shrink-0 
                                    ${category === cat.id 
                                        ? 'btn-dark text-white' 
                                        : 'btn-outline-secondary border-0 bg-body-tertiary'
                                    }`}
                            >
                                <span>{cat.icon}</span>
                                <span>{cat.label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* 4. Paid By */}
                <div className="mb-4">
                    <label className="form-label">Paid By</label>
                    <select 
                        className="form-select"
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

                {/* 5. Split Logic Section */}
                <div className="mb-3">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                        <label className="form-label mb-0">Split Details</label>
                        <div className="btn-group btn-group-sm" role="group">
                            <button type="button" className={`btn ${splitType === 'EQUAL' ? 'btn-primary' : 'btn-outline-secondary'}`} onClick={() => setSplitType('EQUAL')}>= Equal</button>
                            <button type="button" className={`btn ${splitType === 'PERCENT' ? 'btn-primary' : 'btn-outline-secondary'}`} onClick={() => setSplitType('PERCENT')}>% Percent</button>
                            <button type="button" className={`btn ${splitType === 'EXACT' ? 'btn-primary' : 'btn-outline-secondary'}`} onClick={() => setSplitType('EXACT')}>1.23 Exact</button>
                        </div>
                    </div>

                    <div className="d-flex flex-column gap-2">
                        {group.members.map(member => {
                            const isSelected = involvedIds.includes(member.email);
                            return (
                                <div key={member.email} className="d-flex align-items-center gap-2">
                                    <div 
                                        onClick={() => toggleMember(member.email)}
                                        className={`flex-grow-1 border rounded px-3 py-2 user-select-none cursor-pointer d-flex align-items-center justify-content-between transition-all ${isSelected ? 'bg-primary-subtle border-primary text-primary-emphasis' : 'bg-body border-secondary-subtle text-muted opacity-75'}`}
                                    >
                                        <div className="d-flex align-items-center gap-2">
                                            <i className={`bi ${isSelected ? 'bi-check-circle-fill' : 'bi-circle'}`}></i>
                                            <div className="d-flex align-items-center gap-2 px-2 py-1 rounded-pill bg-body-tertiary">
                                                <span className="fw-medium">
                                                    {member.full_name.split(' ')[0]}
                                                </span>
                                                <span className="small text-muted">
                                                    {member.email}
                                                </span>
                                            </div>
                                        </div>
                                        {/* Show Calculated Amount in Equal Mode */}
                                        {isSelected && splitType === 'EQUAL' && amount && (
                                            <span className="small text-muted">
                                                ~{(amount / involvedIds.length).toFixed(2)}
                                            </span>
                                        )}
                                    </div>
                                    {isSelected && splitType !== 'EQUAL' && (
                                        <div className="input-group input-group-sm" style={{ width: '100px' }}>
                                            <input 
                                                type="number"
                                                className="form-control text-end"
                                                placeholder="0"
                                                value={customSplits[member.email] || ''}
                                                onChange={(e) => handleSplitChange(member.email, e.target.value)}
                                            />
                                            <span className="input-group-text">{splitType === 'PERCENT' ? '%' : '₹'}</span>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    {splitType !== 'EQUAL' && (
                        <div className={`mt-2 text-end small fw-bold ${getRemaining() !== '0.00' ? 'text-danger' : 'text-success'}`}>
                            {splitType === 'PERCENT' ? `${getRemaining()}% remaining` : `₹ ${getRemaining()} remaining`}
                        </div>
                    )}
                </div>

                <div className="d-flex justify-content-end gap-2 pt-3 border-top">
                    <Button variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="primary" isLoading={loading}>Save Expense</Button>
                </div>
            </form>
        </Modal>
    );
};

export default AddExpenseModal;