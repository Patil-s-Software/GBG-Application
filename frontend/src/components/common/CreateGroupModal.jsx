import React, { useState } from 'react';
import Modal from '../common/Modal'; // Your new animated modal
import NeuInput from '../common/Modal/NeuInput'; // The Neumorphic input
import NeuButton from '../common/Modal/NeuButton'; // The high-tech button
import './CreateGroupModal.css'; // We will create this next

const CreateGroupModal = ({ isOpen, onClose, onSubmit }) => {
    const [formData, setFormData] = useState({
        groupName: '',
        groupDescription: '',
        groupCategory: 'Trip'
    });
    const [loading, setLoading] = useState(false);

    const categories = [
        { id: 'Trip', icon: '✈️', label: 'Trip' },
        { id: 'Home', icon: '🏠', label: 'Home' },
        { id: 'Couple', icon: '❤️', label: 'Couple' },
        { id: 'Other', icon: '📄', label: 'Other' }
    ];

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        // Simulate API delay so the high-tech animation has time to play
        await onSubmit(formData);
        setLoading(false);
        onClose();
        setFormData({ groupName: '', groupDescription: '', groupCategory: 'Trip' });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Create New Group">
            {/* Removed Bootstrap margins in favor of a clean flex-column with gaps */}
            <form onSubmit={handleSubmit} className="d-flex flex-column gap-4 p-0">
                
                {/* 1. Group Name */}
                <NeuInput 
                    label="GROUP NAME" 
                    placeholder="e.g., Manali Summer" 
                    value={formData.groupName}
                    onChange={(e) => setFormData({ ...formData, groupName: e.target.value })}
                    required
                />

                {/* 2. Description (Custom styled text-area to match NeuInput) */}
                <div className="d-flex flex-column gap-2">
                    <label className="text-uppercase text-secondary small fw-bold" style={{ letterSpacing: '0.5px' }}>
                        Description
                    </label>
                    <div className="neu-input-container">
                        <textarea 
                            className="neu-input-field" 
                            rows="2"
                            placeholder="What's this group for?"
                            value={formData.groupDescription}
                            onChange={(e) => setFormData({ ...formData, groupDescription: e.target.value })}
                            style={{ resize: 'none' }}
                            required
                        />
                    </div>
                </div>

                {/* 3. Category Selection Chips */}
                <div className="d-flex flex-column gap-2">
                    <label className="text-uppercase text-secondary small fw-bold" style={{ letterSpacing: '0.5px' }}>
                        Group Type
                    </label>
                    <div className="category-chip-container">
                        {categories.map((cat) => (
                            <button
                                key={cat.id}
                                type="button"
                                onClick={() => setFormData({ ...formData, groupCategory: cat.id })}
                                className={`category-chip ${formData.groupCategory === cat.id ? 'active' : ''}`}
                            >
                                <span className="fs-5">{cat.icon}</span> 
                                <span className="small fw-semibold">{cat.label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Footer Buttons */}
                {/* Added mt-2 to give it breathing room from the category chips */}
                <div className="d-flex justify-content-end gap-3 mt-2 pt-2">
                    <NeuButton variant="default" onClick={onClose}>Cancel</NeuButton>
                    <NeuButton type="submit" variant="primary" isLoading={loading}>Create Group</NeuButton>
                </div>
            </form>
        </Modal>
    );
};

export default CreateGroupModal;