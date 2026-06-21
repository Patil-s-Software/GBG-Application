import React from 'react';
import { useTheme } from '../../context/ThemeContext';
import './ThemeToggle.css'; // Make sure to import the CSS file!

const ThemeToggle = ({ showLabel = true }) => {
    const { theme, toggleTheme } = useTheme();
    const isDark = theme === 'dark';

    return (
        <div className="d-flex align-items-center justify-content-between w-100">
            
            {showLabel && (
                <span className="small fw-bold" style={{ color: 'var(--text-secondary)' }}>
                    {/* Optional: You can remove this icon if you feel the switch icon is enough */}
                    <i className={`bi ${isDark ? 'bi-moon-stars-fill' : 'bi-sun-fill'} me-2`}></i>
                    {isDark ? 'Dark Mode' : 'Light Mode'}
                </span>
            )}

            {/* The New Animated Button instead of a checkbox */}
            <button 
                className={`theme-toggle-switch ${isDark ? 'dark' : 'light'}`} 
                onClick={toggleTheme}
                aria-label="Toggle Theme"
            >
                <div className="switch-track">
                    <div className="switch-thumb">
                        <i className={`bi ${isDark ? 'bi-moon-stars-fill' : 'bi-sun-fill'}`}></i>
                    </div>
                </div>
            </button>
            
        </div>
    );
};

export default ThemeToggle;