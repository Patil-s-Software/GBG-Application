import React from 'react';

const GlassCard = ({ children, className = '', padding = 'p-0' }) => {
    return (
        <div className={`glass-panel ${padding} ${className}`}>
            {children}
        </div>
    );
};

export default GlassCard;