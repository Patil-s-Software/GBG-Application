import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal'; 
import NeuInput from '../common/Modal/NeuInput'; 
import NeuButton from '../common/Modal/NeuButton'; 
import './CreateGroupModal.css'; 

// Import your API instance
import api from '../../services/api';

const CreateGroupModal = ({ isOpen, onClose, onSubmit }) => {
    const [formData, setFormData] = useState({
        groupName: '',
        groupDescription: '',
        groupCategory: '' // Will be set dynamically after fetch
    });
    
    const [loading, setLoading] = useState(false);
    const [categories, setCategories] = useState([]);
    const [isFetchingConfig, setIsFetchingConfig] = useState(true);

    // Fetch the enum values from the backend when the modal opens
    useEffect(() => {
        if (isOpen) {
            const fetchConfigCategories = async () => {
                setIsFetchingConfig(true);
                try {
                    const res = await api.get('/api/config/init');
                    
                    if (res.data && res.data.groupCategories) {
                        // Map the backend enum strings into our UI objects
                        const formattedCategories = res.data.groupCategories.map(cat => ({
                            id: cat,
                            // Clean up the text for the UI (e.g., "SPORTS_AND_CLUBS" -> "Sports And Clubs")
                            label: cat.replace(/_/g, ' ').replace(/\w\S*/g, w => (w.replace(/^\w/, c => c.toUpperCase()))),
                            icon: getIconForCategory(cat)
                        }));
                        
                        setCategories(formattedCategories);
                        
                        // Set the default selection to the first valid backend category
                        if (formattedCategories.length > 0) {
                            setFormData(prev => ({ ...prev, groupCategory: formattedCategories[0].id }));
                        }
                    }
                } catch (err) {
                    console.error("Failed to load group categories", err);
                } finally {
                    setIsFetchingConfig(false);
                }
            };
            
            fetchConfigCategories();
        }
    }, [isOpen]);

    // Helper to assign a nice emoji to the dynamic backend enums
    const getIconForCategory = (category) => {
        switch (category) {
            case 'TRIP': return '✈️';
            case 'HOME': return '🏠';
            case 'FLATMATES': return '🛋️';
            case 'HOSTEL_AND_PG': return '🏢';
            case 'COUPLE': return '❤️';
            case 'COLLEAGUES': return '💼';
            case 'SPORTS_AND_CLUBS': return '⚽';
            case 'FESTIVAL': return '🎇';
            case 'OTHER': return '📄';
            default: return '👥';
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        
        // Ensure we send exactly what the backend expects
        const payload = {
            name: formData.groupName,
            description: formData.groupDescription,
            groupCategory: formData.groupCategory 
        };
        
        try {
            await onSubmit(payload);
            setFormData({ groupName: '', groupDescription: '', groupCategory: categories[0]?.id || '' });
            onClose();
        } catch (error) {
            console.error("Failed to create group", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Create New Group">
            {isFetchingConfig ? (
                <div className="text-center py-5">
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading categories...</span>
                    </div>
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="d-flex flex-column gap-4 p-0">
                    
                    {/* 1. Group Name */}
                    <NeuInput 
                        label="GROUP NAME" 
                        placeholder="e.g., Manali Summer" 
                        value={formData.groupName}
                        onChange={(e) => setFormData({ ...formData, groupName: e.target.value })}
                        required
                    />

                    {/* 2. Description */}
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
                        <div className="category-chip-container d-flex flex-wrap gap-2">
                            {categories.map((cat) => (
                                <button
                                    key={cat.id}
                                    type="button"
                                    onClick={() => setFormData({ ...formData, groupCategory: cat.id })}
                                    className={`category-chip ${formData.groupCategory === cat.id ? 'active' : ''}`}
                                >
                                    <span className="fs-5">{cat.icon}</span> 
                                    <span className="small fw-semibold text-nowrap">{cat.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Footer Buttons */}
                    <div className="d-flex justify-content-end gap-3 mt-2 pt-2">
                        <NeuButton type="button" variant="default" onClick={onClose}>Cancel</NeuButton>
                        <NeuButton type="submit" variant="primary" isLoading={loading}>Create Group</NeuButton>
                    </div>
                </form>
            )}
        </Modal>
    );
};

export default CreateGroupModal;