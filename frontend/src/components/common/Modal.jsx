// src/components/common/ui/Modal.jsx
import React, { useEffect } from 'react';
import './Modal.css'; // We will create this next

const Modal = ({ isOpen, onClose, title, children }) => {
    // Close on ESC key
    useEffect(() => {
        const handleEsc = (e) => {
            if (e.key === 'Escape') onClose();
        };
        if (isOpen) window.addEventListener('keydown', handleEsc);
        return () => window.removeEventListener('keydown', handleEsc);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div className="neu-modal-overlay" onClick={onClose}>
            {/* e.stopPropagation prevents clicks inside the modal from closing it */}
            <div className="neu-modal-container" onClick={(e) => e.stopPropagation()}>
                
                {/* Header */}
                <div className="neu-modal-header">
                    <h3 className="neu-modal-title">{title}</h3>
                    <button 
                        type="button" 
                        className="neu-close-btn" 
                        aria-label="Close" 
                        onClick={onClose}
                    >
                        ✕
                    </button>
                </div>

                {/* Body */}
                <div className="neu-modal-body">
                    {children}
                </div>
                
            </div>
        </div>
    );
};

export default Modal;