import React, { useState } from 'react';
import Modal from './Modal'; // The reusable modal we made earlier
import InputField from './InputField';
import Button from './Button';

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
        // Simulate API delay or call actual API
        await onSubmit(formData);
        setLoading(false);
        onClose();
        // Reset form
        setFormData({ groupName: '', groupDescription: '', groupCategory: 'Trip' });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Create New Group">
            <form onSubmit={handleSubmit}>
                
                {/* 1. Group Name */}
                <div className="mb-3">
                    <InputField 
                        label="Group Name" 
                        placeholder="e.g., Manali Summer 2026" 
                        value={formData.groupName}
                        onChange={(e) => setFormData({ ...formData, groupName: e.target.value })}
                        required
                    />
                </div>

                {/* 2. Description */}
                <div className="mb-3">
                    <label className="form-label">Description</label>
                    <textarea 
                        className="form-control" // Bootstrap class handles dark mode automatically
                        rows="2"
                        placeholder="What's this group for?"
                        value={formData.groupDescription}
                        onChange={(e) => setFormData({ ...formData, groupDescription: e.target.value })}
                        style={{ resize: 'none' }}
                        required
                    />
                </div>

                {/* 3. Category Selection (Visual Chips) */}
                <div className="mb-4">
                    <label className="form-label mb-2">Group Type</label>
                    <div className="d-flex gap-2 w-100">
                        {categories.map((cat) => (
                            <button
                                key={cat.id}
                                type="button"
                                onClick={() => setFormData({ ...formData, groupCategory: cat.id })}
                                className={`btn flex-fill d-flex align-items-center justify-content-center gap-1 
                                    ${formData.groupCategory === cat.id 
                                        ? 'btn-primary-subtle border-primary text-primary-emphasis' // Selected state (Adaptive)
                                        : 'btn-outline-secondary text-body' // Unselected state (Adaptive)
                                    }`}
                            >
                                <span>{cat.icon}</span> 
                                <span className="small fw-medium">{cat.label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Footer Buttons */}
                <div className="d-flex justify-content-end gap-2 mt-4 pt-3 border-top">
                    <Button variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" className="bg-secondary" isLoading={loading}>Create Group</Button>
                </div>
            </form>
        </Modal>
    );
};

export default CreateGroupModal;