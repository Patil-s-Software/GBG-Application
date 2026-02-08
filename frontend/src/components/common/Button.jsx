import React from 'react';

const Button = ({ 
    children, 
    onClick, 
    type = "button", 
    variant = "primary", // Options: 'primary', 'secondary', 'danger', 'outline'
    isLoading = false, 
    fullWidth = false,
    disabled = false,
    className = "" 
}) => {
    
    // Base styles
    const baseStyle = "px-4 py-2 rounded-lg font-medium transition duration-200 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed text-sm";
    
    // Color Variants
    const variants = {
        primary: "bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800",
        secondary: "bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-200",
        danger: "bg-red-500 text-white hover:bg-red-600",
        outline: "border-2 border-gray-300 text-gray-600 hover:border-gray-400 hover:text-gray-800 bg-transparent"
    };

    return (
        <button
            type={type}
            onClick={onClick}
            disabled={isLoading || disabled}
            className={`${baseStyle} ${variants[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
        >
            {isLoading ? (
                // SVG Loading Spinner
                <div className="d-flex align-items-center gap-2">
    {/* The Spinner */}
    <svg 
        xmlns="http://www.w3.org/2000/svg" 
        fill="none" 
        viewBox="0 0 24 24"
        // FORCE THE SIZE HERE using inline styles
        style={{ width: '16px', height: '16px' }} 
        // Keep animate-spin if you have the CSS for it, otherwise it won't spin
        className="animate-spin text-white"
    >
        <circle 
            className="opacity-25" 
            cx="12" cy="12" r="10" 
            stroke="currentColor" 
            strokeWidth="4"
        ></circle>
        <path 
            className="opacity-75" 
            fill="currentColor" 
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        ></path>
    </svg>
    
    {/* The Text */}
    <span>Loading...</span>
</div>
            ) : (
                children
            )}
        </button>
    );
};

export default Button;