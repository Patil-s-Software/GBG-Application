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
                <div className="flex items-center gap-2">
                    <svg className="animate-spin h-4 w-4 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                    </svg>
                    <span>Loading...</span>
                </div>
            ) : (
                children
            )}
        </button>
    );
};

export default Button;