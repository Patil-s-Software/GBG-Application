import React, { useState } from 'react';
import ProfileSettings from './ProfileSettings';
import PreferencesSettings from './PreferencesSettings';
import SecuritySettings from './SecuritySettings';
import { useAuth } from '../../context/AuthContext'; // Assuming you have this

const SettingsPage = () => {
    const { user, logout } = useAuth();
    const [activeTab, setActiveTab] = useState('profile');

    return (
        <div className="container py-4 animate-fade-in" style={{ maxWidth: '800px' }}>
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h2 className="fw-bold text-body-emphasis mb-1">Settings</h2>
                    <p className="text-body-secondary">Manage your account and preferences</p>
                </div>
                <button onClick={logout} className="btn btn-outline-danger btn-sm">
                    <i className="bi bi-box-arrow-right me-2"></i>Logout
                </button>
            </div>

            <div className="row g-4">
                {/* Sidebar Navigation (Desktop) / Top Nav (Mobile) */}
                <div className="col-md-3">
                    <div className="list-group sticky-top" style={{ top: '20px' }}>
                        <button 
                            className={`list-group-item list-group-item-action border-0 rounded mb-1 ${activeTab === 'profile' ? 'active fw-bold' : 'bg-transparent text-body-secondary'}`}
                            onClick={() => setActiveTab('profile')}
                        >
                            <i className="bi bi-person me-2"></i> Profile
                        </button>
                        <button 
                            className={`list-group-item list-group-item-action border-0 rounded mb-1 ${activeTab === 'preferences' ? 'active fw-bold' : 'bg-transparent text-body-secondary'}`}
                            onClick={() => setActiveTab('preferences')}
                        >
                            <i className="bi bi-sliders me-2"></i> Preferences
                        </button>
                        <button 
                            className={`list-group-item list-group-item-action border-0 rounded mb-1 ${activeTab === 'security' ? 'active fw-bold' : 'bg-transparent text-body-secondary'}`}
                            onClick={() => setActiveTab('security')}
                        >
                            <i className="bi bi-shield-lock me-2"></i> Security
                        </button>
                    </div>
                </div>

                {/* Main Content Area */}
                <div className="col-md-9">
                    {activeTab === 'profile' && <ProfileSettings user={user} />}
                    {activeTab === 'preferences' && <PreferencesSettings />}
                    {activeTab === 'security' && <SecuritySettings />}
                </div>
            </div>
        </div>
    );
};

export default SettingsPage;