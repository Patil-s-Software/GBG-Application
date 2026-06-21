import React, { useState } from 'react';
import ProfileSettings from './ProfileSettings';
import PreferencesSettings from './PreferencesSettings';
import SecuritySettings from './SecuritySettings';
import { useAuth } from '../../context/AuthContext';
import GlassCard from '../../components/common/Modal/GlassCard'; 
import NeuButton from '../../components/common/Modal/NeuButton'; 
import './SettingsPage.css'; // The new CSS file!

const SettingsPage = () => {
    const { user, logout } = useAuth();
    const [activeTab, setActiveTab] = useState('profile');

    // Array to cleanly map out our navigation tabs
    const tabs = [
        { id: 'profile', icon: 'bi-person', label: 'Profile' },
        { id: 'preferences', icon: 'bi-sliders', label: 'Preferences' },
        { id: 'security', icon: 'bi-shield-lock', label: 'Security' }
    ];

    return (
        <div className="settings-container animate-fade-in py-2">
            
            {/* Header Section */}
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h2 className="fw-bold text-body-emphasis mb-1">Settings</h2>
                    <p className="text-secondary small mb-0">Manage your account and preferences</p>
                </div>
                {/* Upgraded Logout Button to use our new Neumorphic engine */}
                <NeuButton className="text-danger" onClick={logout}>
                    <i className="bi bi-box-arrow-right"></i>
                    {/* Hide the text on very small screens to save space */}
                    <span className="d-none d-sm-inline ms-2">Logout</span>
                </NeuButton>
            </div>

            <div className="row g-4">
                {/* Navigation Sidebar (Desktop) / Horizontal Scroll (Mobile) */}
                <div className="col-md-4 col-lg-3">
                    <div className="settings-nav-wrapper">
                        {tabs.map(tab => (
                            <button 
                                key={tab.id}
                                className={`settings-nav-item ${activeTab === tab.id ? 'active' : ''}`}
                                onClick={() => setActiveTab(tab.id)}
                            >
                                <i className={`bi ${tab.icon} nav-icon`}></i>
                                <span className="fw-semibold">{tab.label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Main Content Area */}
                <div className="col-md-8 col-lg-9">
                    {/* Wrapped the content in our GlassCard for unified styling */}
                    <GlassCard className="settings-content-card p-0 p-md-4 border-0 bg-transparent bg-md-glass">
                        {activeTab === 'profile' && <ProfileSettings user={user} />}
                        {activeTab === 'preferences' && <PreferencesSettings />}
                        {activeTab === 'security' && <SecuritySettings />}
                    </GlassCard>
                </div>
            </div>
            
        </div>
    );
};

export default SettingsPage;