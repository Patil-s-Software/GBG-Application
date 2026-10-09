import React from 'react';

const ExpenseSplitSection = ({
    groupMembers,
    userEmail,
    payerId,
    setPayerId,
    splitType,
    setSplitType,
    involvedIds,
    toggleMember,
    amount,
    customSplits,
    handleSplitChange,
    getRemaining
}) => {
    return (
        <>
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
                        {groupMembers.map(member => (
                            <option key={member.email} value={member.email.toLowerCase()}>
                                {member.email.toLowerCase() === userEmail?.toLowerCase() ? "You" : (member.full_name || member.email)}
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
                    {groupMembers.map(member => {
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
        </>
    );
};

export default ExpenseSplitSection;