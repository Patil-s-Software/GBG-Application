import React from 'react';

const NeuButton = ({ children, variant = 'default', className = '', isLoading, ...props }) => {
    const variantClass = variant === 'primary' ? 'primary' : '';
    
    return (
        <button 
            className={`neu-button ${variantClass} ${className}`} 
            disabled={isLoading || props.disabled}
            {...props}
        >
            {isLoading ? 'Loading...' : children}
        </button>
    );
};

export default NeuButton;