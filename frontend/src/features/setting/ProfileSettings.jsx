import React, { useState } from 'react';
import { Modal, Button, Alert } from 'react-bootstrap'; // Added Alert
import { AVATAR_MAP, getAvatar } from '../../util/avatarHelper';
import { userUpdate } from '../../services/userService';

const ProfileSettings = ({ user }) => {
    // Form State
    const [name, setName] = useState(user?.full_name || '');
    const [number, setNumber] = useState(user?.mobile_number || '');
    const [selectedAvatarKey, setSelectedAvatarKey] = useState(user?.avatar_url || null); 
    
    // UI State
    const [showAvatarModal, setShowAvatarModal] = useState(false);
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState({ type: '', message: '' }); // To show Success/Error messages

    const handleSave = async (e) => {
        e.preventDefault();
        setLoading(true);
        setStatus({ type: '', message: '' }); // Clear previous messages
        
        // Basic Validation
        if (!name.trim()) {
            setStatus({ type: 'danger', message: 'Full Name cannot be empty.' });
            setLoading(false);
            return;
        }

        if(number.length !== 10 && number.length !== 0) { // Allow empty (to remove number) or exactly 10 digits
            setStatus({ type: 'danger', message: 'Mobile Number should be 10 digits.' });
            return;
        }

        try {
            // 1. Construct Payload
            const payload = {
                full_name: name,
                avatar_url: selectedAvatarKey,
                mobile_number: number,
            };

            // 2. Call API
            await userUpdate(payload);
            
            // 3. Show Success
            setStatus({ type: 'success', message: 'Profile updated successfully!' });

            // Optional: Auto-hide success message after 3 seconds
            setTimeout(() => setStatus({ type: '', message: '' }), 3000);

        } catch (error) {
            console.error("Update failed:", error);
            setStatus({ type: 'danger', message: 'Failed to update profile. Please try again.' });
        } finally {
            setLoading(false);
        }
    };

    const currentAvatarDisplay = getAvatar(selectedAvatarKey);

    return (
        <div className="card shadow-sm border-0 bg-body-tertiary">
            <div className="card-body p-4">
                <h5 className="fw-bold mb-4 text-body-emphasis">Profile Information</h5>

                {/* Status Message (Success/Error) */}
                {status.message && (
                    <Alert variant={status.type} className="py-2 small animate-fade-in">
                        {status.message}
                    </Alert>
                )}

                {/* Avatar Display Section */}
                <div className="d-flex align-items-center mb-4">
                    <div 
                        className="rounded-circle bg-primary-subtle d-flex align-items-center justify-content-center border border-2 border-primary fs-1 fw-bold me-3 shadow-sm"
                        style={{ width: '80px', height: '80px', cursor: 'pointer' }}
                        onClick={() => setShowAvatarModal(true)}
                    >
                        {currentAvatarDisplay ? (
                            <span>{currentAvatarDisplay}</span>
                        ) : (
                            <span className="text-primary">{name?.charAt(0) || 'U'}</span>
                        )}
                    </div>

                    <div>
                        <button 
                            type="button" 
                            className="btn btn-sm btn-outline-primary mb-1"
                            onClick={() => setShowAvatarModal(true)}
                        >
                            Change Avatar
                        </button>
                        <div className="small text-body-secondary">Choose a fun avatar from our list!</div>
                    </div>
                </div>

                {/* Form Section */}
                <form onSubmit={handleSave}>
                    <div className="mb-3">
                        <label className="form-label small fw-bold text-body-secondary">Full Name</label>
                        <input 
                            type="text" 
                            className="form-control" 
                            value={name} 
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Enter your full name"
                        />
                    </div>
                    
                  <div className="mb-3">
                     <label className="form-label small fw-bold text-body-secondary">
                          Mobile Number
                    </label>

                        <input
                            type="text"
                            className="form-control"
                            value={number}
                            maxLength={10}
                            placeholder="Enter 10 digit mobile number"
                            onChange={(e) => {
                                const value = e.target.value;

                                // Allow only digits
                                if (/^\d*$/.test(value)) {
                                    setNumber(value);
                                }
                            }}
                        />
                    </div>


                    <div className="mb-3">
                        <label className="form-label small fw-bold text-body-secondary">Email Address</label>
                        <input 
                            type="email" 
                            className="form-control bg-body-secondary" 
                            value={user?.email || ''} 
                            disabled 
                            title="Contact support to change email"
                        />
                        <div className="form-text">Email cannot be changed directly.</div>
                    </div>

                    <div className="text-end mt-4">
                        <button type="submit" className="btn btn-primary px-4" disabled={loading}>
                            {loading ? (
                                <>
                                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                    Saving...
                                </>
                            ) : (
                                'Save Changes'
                            )}
                        </button>
                    </div>
                </form>

                {/* --- AVATAR SELECTION MODAL --- */}
                <Modal show={showAvatarModal} onHide={() => setShowAvatarModal(false)} centered size="lg">
                    <Modal.Header closeButton className="border-0">
                        <Modal.Title className="fw-bold fs-5">Pick Your Avatar</Modal.Title>
                    </Modal.Header>
                    <Modal.Body className="pt-0">
                        <div className="d-flex flex-wrap gap-3 justify-content-center py-3">
                            {Object.entries(AVATAR_MAP).map(([key, emoji]) => (
                                <button
                                    key={key}
                                    type="button"
                                    className={`btn rounded-circle d-flex align-items-center justify-content-center p-0 transition-all ${selectedAvatarKey === key ? 'btn-primary shadow scale-110' : 'btn-light bg-body-secondary'}`}
                                    style={{ 
                                        width: '64px', 
                                        height: '64px', 
                                        fontSize: '32px',
                                        border: selectedAvatarKey === key ? '3px solid #0d6efd' : 'none'
                                    }}
                                    onClick={() => {
                                        setSelectedAvatarKey(key);
                                        setShowAvatarModal(false);
                                    }}
                                    title={key}
                                >
                                    {emoji}
                                </button>
                            ))}
                        </div>
                    </Modal.Body>
                    <Modal.Footer className="border-0 bg-body-tertiary">
                        <Button 
                            variant="link" 
                            className="text-danger text-decoration-none me-auto"
                            onClick={() => {
                                setSelectedAvatarKey(null);
                                setShowAvatarModal(false);
                            }}
                        >
                            Remove Avatar
                        </Button>
                        <Button variant="secondary" onClick={() => setShowAvatarModal(false)}>Close</Button>
                    </Modal.Footer>
                </Modal>
            </div>
        </div>
    );
};

export default ProfileSettings;