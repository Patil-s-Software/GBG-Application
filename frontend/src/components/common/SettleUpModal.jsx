// src/components/settlement/SettleUpModal.jsx
import React, { useState } from 'react';
import { Modal, Button, Form, Alert } from 'react-bootstrap';
import api from '../../services/api';

const SettleUpModal = ({ show, onHide, friend, onSuccess }) => {
    const [loading, setLoading] = useState(false);
    const [note, setNote] = useState('');
    const [error, setError] = useState(null);

    if (!friend) return null;

    const handleSubmit = async () => {
        setLoading(true);
        setError(null);

        try {
            // Call Backend Initiate API
            await api.post('/api/settle/initiate', {
                payeeId: friend.userId,
                mode: 'CASH', // Fixed as per your requirement
                note: note
            });

            // Success!
            onHide();
            alert(`Request sent to ${friend.name}! They need to approve it.`);
            if (onSuccess) onSuccess(); 

        } catch (err) {
            console.error(err);
            setError("Failed to send request. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal show={show} onHide={onHide} centered>
            <Modal.Header closeButton className="border-0">
                <Modal.Title className="fs-5">Settle Up</Modal.Title>
            </Modal.Header>
            <Modal.Body className="text-center pb-4">
                
                {/* Avatar & Amount */}
                <div className="mb-4">
                    <div className="display-4 fw-bold text-dark mb-1">₹{friend.amount}</div>
                    <p className="text-muted">
                        Paying <span className="fw-bold text-dark">{friend.name}</span>
                    </p>
                </div>

                {/* Info Alert */}
                <Alert variant="info" className="text-start small">
                    <i className="bi bi-info-circle me-2"></i>
                    Pay <strong>₹{friend.amount}</strong> via Cash or UPI app outside. 
                    Then click "I Paid" below. {friend.name} will get a notification to confirm.
                </Alert>

                {/* Optional Note */}
                <Form.Group className="mb-3 text-start">
                    <Form.Label className="small text-muted">Note (Optional)</Form.Label>
                    <Form.Control 
                        type="text" 
                        placeholder="e.g. Paid at Starbucks via GPay" 
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        className="bg-light border-0"
                    />
                </Form.Group>

                {error && <div className="text-danger small mb-3">{error}</div>}

                <div className="d-grid gap-2">
                    <Button variant="success" size="lg" onClick={handleSubmit} disabled={loading}>
                        {loading ? 'Sending...' : 'I have Paid'}
                    </Button>
                    <Button variant="link" className="text-decoration-none text-muted" onClick={onHide}>
                        Cancel
                    </Button>
                </div>

            </Modal.Body>
        </Modal>
    );
};

export default SettleUpModal;