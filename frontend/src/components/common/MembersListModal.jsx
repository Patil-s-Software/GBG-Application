import React, { useState } from 'react';
import Modal from './Modal';
import Button from './Button';
import { getAvatar } from '../../util/avatarHelper';

const MembersListModal = ({ isOpen, onClose, members, onAddMember }) => {
    const [isAdding, setIsAdding] = useState(false);
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleAddSubmit = async (e) => {
        e.preventDefault();
        setError('');
    
        if (!email.includes('@')) {
            setError('Please enter a valid email address');
            return;
        }

        setLoading(true);
        try {
            await onAddMember(email);
            setEmail('');
            setIsAdding(false);
        } catch (err) {
            // Handle the dynamic error message from the Backend
            // Check both err.response.data.message AND err.response.data.data.message
            // depending on how your ApiResponse wrapper is structured.
            const errorMessage = err.response?.data?.data?.message
                                 || err.response?.data?.message
                                 || err.message
                                 || 'An unexpected error occurred';

            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={`Group Members (${members.length})`}>
            
            {/* 1. The List of Current Members */}
            <div className="mb-4" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                <ul className="list-group list-group-flush">
                    {members.map((member) => (
                        <li key={member.email} className="list-group-item d-flex align-items-center px-0 py-3 border-bottom-0">
                            {/* Avatar Circle */}
                            <div 
                                className="rounded-circle bg-primary-subtle text-primary fw-bold d-flex align-items-center justify-content-center me-3" 
                                style={{ width: '40px', height: '40px' }}
                            >
                                {getAvatar(member?.avatar_url) || (member?.full_name ? member.full_name[0].toUpperCase() : 'U')}
                            </div>
                            
                            {/* User Details */}
                            <div className="flex-grow-1">
                                <h6 className="mb-0 fw-bold">
                                    {member.full_name}
                                    {/* Admin Badge */}
                                    {member.admin && (
    <span
        className="d-inline-flex align-items-center justify-content-center rounded-circle bg-primary text-white ms-2"
        style={{ width: '28px', height: '28px', fontSize: '12px', fontWeight: '600' }}
        title="Admin"
    >
        <i className="bi bi-shield-fill"></i>
    </span>
)}
                                </h6>
                                <small className="text-muted">{member.email || "No email visible"}</small>
                            </div>

                            {/* Optional: Role Badge */}
                            {/* <span className="badge bg-light text-secondary border">Member</span> */}
                        </li>
                    ))}
                </ul>
            </div>

            {/* 2. The "Add Member" Section */}
            {!isAdding ? (
                // State A: The Button
                <button 
                    className="btn btn-outline-primary w-100 d-flex align-items-center justify-content-center gap-2 py-2 dashed-border"
                    onClick={() => setIsAdding(true)}
                    style={{ borderStyle: 'dashed' }}
                >
                    <i className="bi bi-person-plus-fill"></i>
                    Add New Member
                </button>
            ) : (
                // State B: The Input Form
                <form onSubmit={handleAddSubmit} className="bg-body-tertiary p-3 rounded border animate-fade-in">
    <label className="form-label small fw-bold text-body-secondary">Add by Email</label>
    
    {/* 1. Input Field (Standalone, full width) */}
    <input 
        type="email" 
        className={`form-control mb-3 ${error ? 'is-invalid' : ''}`}
        placeholder="friend@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        autoFocus
    />
    
    {error && <div className="text-danger small mb-3">{error}</div>}
    
    {/* 2. Button Row (Aligned to the Right) */}
    <div className="d-flex justify-content-end gap-2">
        <Button 
            type="button" 
            variant="secondary" // Using secondary (Grey) makes 'Add' pop more
            className="btn-sm"
            onClick={() => {
                setIsAdding(false);
                setError('');
            }}
        >
            Cancel
        </Button>

        <Button type="submit" variant="primary" className="btn-sm" isLoading={loading}>
            Add Member
        </Button>
    </div>
</form>
            )}
        </Modal>
    );
};

export default MembersListModal;