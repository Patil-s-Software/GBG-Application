import React from 'react';

const NeuInput = ({ label, prefix, suffix, className = '', ...props }) => {
    return (
        <div className={`d-flex flex-column gap-2 ${className}`}>
            {label && <label style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>{label}</label>}
            <div className="neu-input-container">
                {prefix && <span style={{ color: 'var(--text-muted)', fontWeight: 'bold', marginRight: '8px' }}>{prefix}</span>}
                <input className="neu-input-field" {...props} />
                {suffix && <span style={{ color: 'var(--text-muted)', marginLeft: '8px' }}>{suffix}</span>}
            </div>
        </div>
    );
};

export default NeuInput;