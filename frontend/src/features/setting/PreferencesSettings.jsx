import React, { useState, useEffect } from 'react';

const PreferencesSettings = () => {
    // Basic logic to toggle theme class on body
    const [isDarkMode, setIsDarkMode] = useState(() => localStorage.getItem('theme') === 'dark');
    const [currency, setCurrency] = useState('INR');

    const toggleTheme = () => {
        const newMode = !isDarkMode;
        setIsDarkMode(newMode);
        
        // Apply to DOM
        document.documentElement.setAttribute('data-bs-theme', newMode ? 'dark' : 'light');
        localStorage.setItem('theme', newMode ? 'dark' : 'light');
    };

    return (
        <div className="card shadow-sm border-0 bg-body-tertiary">
            <div className="card-body p-4">
                <h5 className="fw-bold mb-4 text-body-emphasis">App Preferences</h5>

                {/* Appearance */}
                <div className="d-flex justify-content-between align-items-center mb-4 pb-3 border-bottom">
                    <div>
                        <h6 className="mb-1 fw-bold text-body-emphasis">Dark Mode</h6>
                        <p className="small text-body-secondary mb-0">Switch between light and dark themes.</p>
                    </div>
                    <div className="form-check form-switch">
                        <input 
                            className="form-check-input" 
                            type="checkbox" 
                            role="switch" 
                            checked={isDarkMode}
                            onChange={toggleTheme}
                            style={{ width: '3em', height: '1.5em' }}
                        />
                    </div>
                </div>

                {/* Currency */}
                <div className="mb-3">
                    <label className="form-label small fw-bold text-body-secondary">Default Currency</label>
                    <select 
                        className="form-select" 
                        value={currency} 
                        onChange={(e) => setCurrency(e.target.value)}
                    >
                        <option value="INR">INR (₹) - Indian Rupee</option>
                        {/* <option value="USD">USD ($) - US Dollar</option>
                        <option value="EUR">EUR (€) - Euro</option> */}
                    </select>
                    <div className="form-text">This will be the default for new groups you create.</div>
                </div>
            </div>
        </div>
    );
};

export default PreferencesSettings;