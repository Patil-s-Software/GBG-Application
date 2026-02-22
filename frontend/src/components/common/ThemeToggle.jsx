import React from 'react';
import { useTheme } from '../../context/ThemeContext';

const ThemeToggle = ({ showLabel = true }) => {

    const { theme, toggleTheme } = useTheme();

    return (
        <div className="d-flex align-items-center justify-content-between">
            
            {showLabel && (
                <span className="small fw-bold">
                    <i className={`bi ${theme === 'dark' ? 'bi-moon-stars-fill' : 'bi-sun-fill'} me-2`}></i>
                    {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
                </span>
            )}

            <div className="form-check form-switch">
                <input
                    className="form-check-input"
                    type="checkbox"
                    role="switch"
                    checked={theme === 'dark'}
                    onChange={toggleTheme}
                    style={{ cursor: 'pointer' }}
                />
            </div>
        </div>
    );
};

export default ThemeToggle;