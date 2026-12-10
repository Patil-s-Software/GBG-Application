import React, { useState, useEffect } from 'react';
import Modal from './Modal';
import GlassCard from './Modal/GlassCard';
import NeuButton from './Modal/NeuButton';
import NeuInput from './Modal/NeuInput';

const GROUP_CATEGORIES = [
    'FLATMATES', 'HOSTEL_AND_PG', 'TRIP', 
    'COLLEAGUES', 'SPORTS_AND_CLUBS', 'FESTIVAL', 
    'COUPLE', 'OTHER'
];

const EditGroupModal = ({ isOpen, onClose, group, onSubmit }) => {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState('');
    const [loading, setLoading] = useState(false);

    // Populate form when modal opens
    useEffect(() => {
        if (isOpen && group) {
            setName(group.name || '');
            setDescription(group.description || '');
            setCategory(group.groupCategory || group.category || 'OTHER');
        }
    }, [isOpen, group]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            // NOTE: Make sure the keys match your backend GroupRequest DTO
            await onSubmit({ name, description, groupCategory: category });
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Edit Group">
            <GlassCard padding="p-4">
                <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
                    <NeuInput 
                        label="Group Name" 
                        value={name} 
                        onChange={(e) => setName(e.target.value)} 
                        required 
                    />
                    
                    <div className="d-flex flex-column gap-1">
                        <label className="text-muted small fw-bold">Category</label>
                        <select 
                            className="form-select bg-light border-0" 
                            style={{ borderRadius: '10px', padding: '10px 15px', color: 'var(--text-primary)' }}
                            value={category} 
                            onChange={(e) => setCategory(e.target.value)}
                        >
                            {GROUP_CATEGORIES.map(cat => (
                                <option key={cat} value={cat}>{cat.replace(/_/g, ' ')}</option>
                            ))}
                        </select>
                    </div>

                    <div className="d-flex flex-column gap-1">
                        <label className="text-muted small fw-bold">Description (Optional)</label>
                        <textarea 
                            className="form-control bg-light border-0"
                            style={{ borderRadius: '10px', padding: '10px 15px', resize: 'none', color: 'var(--text-primary)' }}
                            rows="3"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                        ></textarea>
                    </div>

                    <div className="d-flex justify-content-end gap-3 mt-3 pt-3" style={{ borderTop: '1px solid var(--glass-border)' }}>
                        <NeuButton type="button" variant="default" onClick={onClose}>Cancel</NeuButton>
                        <NeuButton type="submit" variant="primary" isLoading={loading}>Save Changes</NeuButton>
                    </div>
                </form>
            </GlassCard>
        </Modal>
    );
};

export default EditGroupModal;