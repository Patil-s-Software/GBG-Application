import React, { useState } from 'react';
import ThemeToggle from '../../components/common/ThemeToggle';
const PreferencesSettings = () => {

    const [currency, setCurrency] = useState('INR');

    return (
        <div className="card shadow-sm border-0 bg-body-tertiary">
            <div className="card-body p-4">
                <h5 className="fw-bold mb-4 text-body-emphasis">App Preferences</h5>

                {/* Appearance */}
                
                <div className="mb-4 pb-3 border-bottom">
                    <ThemeToggle />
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