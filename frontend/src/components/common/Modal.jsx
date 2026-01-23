import React, { useEffect } from 'react';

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
        <>
            {/* 1. The Backdrop (Dark overlay) */}
            <div 
                className="modal-backdrop fade show" 
                style={{ zIndex: 1050 }}
                onClick={onClose}
            ></div>

            {/* 2. The Modal Container */}
            <div 
                className="modal fade show d-block" 
                tabIndex="-1" 
                role="dialog" 
                style={{ zIndex: 1055 }}
                aria-modal="true"
            >
                <div className="modal-dialog modal-dialog-centered">
                    {/* 'modal-content' automatically handles Light (White) vs Dark (Dark Grey) backgrounds */}
                    <div className="modal-content shadow-lg">
                        
                        {/* Header */}
                        <div className="modal-header border-bottom-0 pb-0">
                            <h5 className="modal-title fw-bold">{title}</h5>
                            <button 
                                type="button" 
                                className="btn-close" 
                                aria-label="Close" 
                                onClick={onClose}
                            ></button>
                        </div>

                        {/* Body */}
                        <div className="modal-body p-4">
                            {children}
                        </div>

                        {/* Note: Footer is usually passed inside 'children' or we can add a prop for it */}
                    </div>
                </div>
            </div>
        </>
    );
};

export default Modal;