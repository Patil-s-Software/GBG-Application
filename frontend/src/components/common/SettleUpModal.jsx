// src/components/settlement/SettleUpModal.jsx
import React, { useState } from 'react';
import { Modal, Button, Form, Alert } from 'react-bootstrap';
import api from '../../services/api';

const SettleUpModal = ({ show, onHide, friend, onSuccess }) => {
    const [loading, setLoading] = useState(false);
    const [note, setNote] = useState('');
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);

    if (!friend) return null;

    const resetState = () => {
        setNote('');
        setError(null);
        setSuccess(null);
    };

    const handleClose = () => {
        resetState();
        onHide();
    };

    const handleSubmit = async () => {
        setLoading(true);
        setError(null);
        setSuccess(null);

        try {
            // Call Backend Initiate API
            await api.post('/api/settle/initiate', {
                payeeId: friend.userId,
                mode: 'CASH',
                note: note
            });

            // Show success message inside modal
            setSuccess(`Request sent to ${friend.name}. They need to approve it.`);

            // Refresh parent if needed
            if (onSuccess) onSuccess();

        } catch (err) {
            console.error(err);

            // Safe backend error extraction
            const apiMessage =
                err?.response?.data?.message ||
                err?.response?.data?.error ||
                (typeof err?.response?.data === 'string' ? err.response.data : null) ||
                "Failed to send request. Please try again.";

            setError(apiMessage);

        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal show={show} onHide={handleClose} centered>
            <Modal.Header closeButton className="border-0">
                <Modal.Title className="fs-5">Settle Up</Modal.Title>
            </Modal.Header>

            <Modal.Body className="text-center pb-4">

                {/* Avatar & Amount */}
                <div className="mb-4">
                    <div className="display-4 fw-bold text-body mb-1">₹{friend.amount}</div>
                    <p className="text-muted">
                        Paying <span className="fw-bold text-body">{friend.name}</span>
                    </p>
                </div>

                {/* Info Alert */}
                <Alert variant="info" className="text-start small">
                    <i className="bi bi-info-circle me-2"></i>
                    Pay <strong>₹{friend.amount}</strong> via Cash or UPI app outside.
                    Then click "I Paid" below. {friend.name} will get a notification to confirm.
                </Alert>

                {/* Success Alert */}
                {success && (
                    <Alert
                        variant="success"
                        dismissible
                        onClose={() => setSuccess(null)}
                        className="text-start small"
                    >
                        <i className="bi bi-check-circle me-2"></i>
                        {success}
                    </Alert>
                )}

                {/* Error Alert */}
                {error && (
                    <Alert
                        variant="danger"
                        dismissible
                        onClose={() => setError(null)}
                        className="text-start small"
                    >
                        <i className="bi bi-exclamation-triangle me-2"></i>
                        {error}
                    </Alert>
                )}

                {/* Optional Note */}
                <Form.Group className="mb-3 text-start">
                    <Form.Label className="small text-muted">Note (Optional)</Form.Label>
                    <Form.Control
                        type="text"
                        placeholder="e.g. Paid at Starbucks via GPay"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        className="bg-body border-0"
                    />
                </Form.Group>

                <div className="d-grid gap-2">
                    <Button
                        variant="success"
                        size="lg"
                        onClick={handleSubmit}
                        disabled={loading || success}
                    >
                        {loading ? 'Sending...' : 'I have Paid'}
                    </Button>

                    <Button
                        variant="link"
                        className="text-decoration-none text-muted"
                        onClick={handleClose}
                    >
                        Close
                    </Button>
                </div>

            </Modal.Body>
        </Modal>
    );
};

export default SettleUpModal;