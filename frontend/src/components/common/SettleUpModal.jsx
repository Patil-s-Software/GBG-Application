// src/components/settlement/SettleUpModal.jsx
import React, { useEffect, useState } from 'react';
import { Modal, Button, Alert, Form } from 'react-bootstrap';
import api from '../../services/api';

const SettleUpModal = ({ show, onHide, friend, onSuccess }) => {
    const [loading, setLoading] = useState(false);
    const [amount, setAmount] = useState('');
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);

    useEffect(() => {
        setAmount(friend?.amount?.toString() || '');
    }, [friend]);

    if (!friend) return null;

    const resetState = () => {
        setError(null);
        setSuccess(null);
    };

    const handleClose = () => {
        resetState();
        onHide();
    };

    const handleSubmit = async () => {
        const paymentAmount = Number(amount);
        if (!friend.email) {
            setError("The recipient's email address is unavailable.");
            return;
        }
        if (!Number.isFinite(paymentAmount) || paymentAmount <= 0) {
            setError('Enter a valid payment amount greater than zero.');
            return;
        }

        setLoading(true);
        setError(null);
        setSuccess(null);

        try {
            // Call Backend Initiate API
            await api.post('/api/settlements', {
                receiverEmail: friend.email,
                amount: paymentAmount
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
                    <p className="text-muted">
                        Paying <span className="fw-bold text-body">{friend.name}</span>
                    </p>
                </div>

                <Form.Group className="mb-4 text-start">
                    <Form.Label className="small text-muted">Amount to pay</Form.Label>
                    <Form.Control
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={amount}
                        onChange={(event) => setAmount(event.target.value)}
                        className="bg-body"
                        required
                    />
                </Form.Group>

                {/* Info Alert */}
                <Alert variant="info" className="text-start small">
                    <i className="bi bi-info-circle me-2"></i>
                    Pay <strong>₹{amount || '0.00'}</strong> via Cash or UPI app outside.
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