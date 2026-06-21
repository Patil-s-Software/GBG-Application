import React from 'react';
import { NavLink } from 'react-router-dom';
import './BottomNav.css'; 

const BottomNav = () => {
    // Make sure all icons here are the OUTLINE versions (removed -fill from pie-chart)
    const mobileLinks = [
        { name: 'Home', path: '/dashboard', icon: 'bi-house', comingSoon: false },
        { name: 'Groups', path: '/groups', icon: 'bi-people', comingSoon: false },
        { name: 'Reports', path: '/activity', icon: 'bi-pie-chart', comingSoon: true },
        { name: 'Account', path: '/settings', icon: 'bi-person', comingSoon: false },
    ];

    const handleLinkClick = (e, isDisabled) => {
        if (isDisabled) e.preventDefault();
    };

    return (
        <div className="mobile-bottom-nav d-lg-none">
            {mobileLinks.map((link) => (
                <NavLink
                    key={link.path}
                    to={link.path}
                    className={({ isActive }) => `bottom-nav-item ${isActive && !link.comingSoon ? 'active' : ''}`}
                    onClick={(e) => handleLinkClick(e, link.comingSoon)}
                    style={{ 
                        cursor: link.comingSoon ? 'not-allowed' : 'pointer',
                        opacity: link.comingSoon ? 0.5 : 1
                    }}
                >
                    {({ isActive }) => (
                        <>
                            {/* Magic Trick: Append '-fill' to the icon class if it is active! */}
                            <i className={`bi ${isActive && !link.comingSoon ? link.icon + '-fill' : link.icon} bottom-nav-icon`}></i>
                            <span className="bottom-nav-text">{link.name}</span>
                        </>
                    )}
                </NavLink>
            ))}
        </div>
    );
};

export default BottomNav;