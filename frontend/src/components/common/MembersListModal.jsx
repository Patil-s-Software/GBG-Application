import React, { useState } from 'react';
import Modal from './Modal';
import Button from './Button';
import { getAvatar } from '../../util/avatarHelper';

const MembersListModal = ({ isOpen, onClose, members, onAddMember, success, error: memberError, status }) => {
    const [isAdding, setIsAdding] = useState(false);
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [formError, setFormError] = useState('');

    const handleAddSubmit = async (e) => {
        e.preventDefault();
        setFormError('');
    
        if (!email.includes('@')) {
            setFormError('Please enter a valid email address');
            return;
        }

        setLoading(true);
        try {
            await onAddMember(email);
            setEmail('');
            setIsAdding(false);
        } catch (err) {
            // The parent handler will expose the backend error via memberError.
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
        className={`form-control mb-3 ${formError ? 'is-invalid' : ''}`}
        placeholder="friend@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        autoFocus
    />
    
    {formError && <div className="text-danger small mb-3">{formError}</div>}
    
    {/* 2. Button Row (Aligned to the Right) */}
    <div className="d-flex justify-content-end gap-2">
        <Button 
            type="button" 
            variant="secondary"
            className="btn-sm"
            onClick={() => {
                setIsAdding(false);
                setFormError('');
            }}
        >
            Cancel
        </Button>

        <Button type="submit" variant="primary" className="btn-sm text-body-secondary" isLoading={loading}>
            Add Member
        </Button>
    </div>
</form>
            )}
    {(success || memberError) && (
  <div className="mt-3 p-2">

    {success && (
      <div
        className="d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-between gap-2 px-3 py-2 rounded-4 shadow-sm border"
        style={{
          backgroundColor: "var(--bs-primary-bg-subtle)",
          color: "var(--bs-primary-text-emphasis)",
          borderColor: "var(--bs-primary-border-subtle)",
        }}
      >
        {/* LEFT SECTION */}
        <div className="d-flex align-items-center gap-2">
          <div
            className="d-flex align-items-center justify-content-center rounded-circle"
            style={{
              width: "2rem",
              height: "2rem",
              backgroundColor: "var(--bs-primary)",
              color: "var(--bs-body-bg)",
              flexShrink: 0,
            }}
          >
            <i className="bi bi-check-lg"></i>
          </div>

          <div className="small text-body-secondary">
            {success}
          </div>
        </div>

        {/* RIGHT BADGE */}
        <span
          className="badge rounded-pill border border-primary align-self-center align-self-sm-center"
          style={{
            borderColor: "var(--bs-primary-border-subtle)",
            color: "var(--bs-primary-text-emphasis)",
          }}
        >
          {status}
        </span>
      </div>
    )}

    {memberError && (
      <div className="alert alert-danger mt-2 mb-0 py-2 rounded-3">
        {memberError}
      </div>
    )}

  </div>
)}
            </Modal>
        );
    };

export default MembersListModal;