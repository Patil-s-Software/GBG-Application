import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';

const Sidebar = ({ isOpen, onClose }) => {
    const { theme, toggleTheme } = useTheme();

    // 1. Add a 'comingSoon' flag to specific links
    const links = [
        { name: 'Dashboard', path: '/dashboard', icon: 'bi-speedometer2', comingSoon: false },
        { name: 'My Groups', path: '/groups', icon: 'bi-people', comingSoon: false },
        { name: 'Activity', path: '/activity', icon: 'bi-lightning', comingSoon: true }, // Disabled
        { name: 'Settings', path: '/settings', icon: 'bi-gear', comingSoon: false },      // Disabled
    ];

    const handleLinkClick = (e, isDisabled) => {
        // 2. Prevent navigation if the link is disabled
        if (isDisabled) {
            e.preventDefault();
            return;
        }
        if (window.innerWidth < 992) onClose();
    };

    return (
        <>
            {/* Mobile Overlay */}
            <div 
                className={`position-fixed top-0 start-0 w-100 h-100 bg-dark opacity-50 d-lg-none ${isOpen ? 'd-block' : 'd-none'}`}
                style={{ zIndex: 1035 }}
                onClick={onClose}
            ></div>

            {/* Sidebar Container */}
            <div 
                className={`d-flex flex-column flex-shrink-0 p-3 bg-body-tertiary border-end position-fixed h-100`}
                style={{ 
                    width: '250px', 
                    top: '60px', 
                    left: 0,
                    zIndex: 1038,
                    transition: 'transform 0.3s ease-in-out',
                    transform: isOpen ? 'translateX(0)' : 'translateX(-100%)',
                }}
            >
                <ul className="nav nav-pills flex-column mb-auto">
                    {links.map((link) => (
                        <li className="nav-item mb-1" key={link.path}>
                            <NavLink
                                to={link.path}
                                className={({ isActive }) => 
                                    `nav-link d-flex align-items-center justify-content-between ${
                                        // 3. Conditional Styling: If comingSoon, grey it out and remove hover effects
                                        link.comingSoon 
                                            ? 'text-muted' 
                                            : (isActive ? 'active' : 'link-body-emphasis')
                                    }`
                                }
                                onClick={(e) => handleLinkClick(e, link.comingSoon)}
                                style={{ 
                                    cursor: link.comingSoon ? 'not-allowed' : 'pointer',
                                    opacity: link.comingSoon ? 0.7 : 1
                                }}
                            >
                                <div className="d-flex align-items-center gap-2">
                                    <i className={`bi ${link.icon}`}></i>
                                    {link.name}
                                </div>

                                {/* 4. The Badge */}
                                {link.comingSoon && (
                                    <span className="badge bg-secondary" style={{ fontSize: '0.65rem' }}>
                                        Soon
                                    </span>
                                )}
                            </NavLink>
                        </li>
                    ))}
                </ul>
                
                {/* Theme Toggle Section */}
                <div className="mt-auto p-3 border-top">
                    <div className="d-flex align-items-center justify-content-between">
                        <span className="small fw-bold">
                            <i className={`bi ${theme === 'dark' ? 'bi-moon-stars-fill' : 'bi-sun-fill'} me-2`}></i>
                            {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
                        </span>
                        
                        <div className="form-check form-switch">
                            <input 
                                className="form-check-input" 
                                type="checkbox" 
                                role="switch" 
                                id="themeSwitch"
                                checked={theme === 'dark'}
                                onChange={toggleTheme}
                                style={{ cursor: 'pointer' }}
                            />
                        </div>
                    </div>
                </div>

                <div className="p-3 text-center opacity-50">
                    <small className="d-block">Project GBG v1.0</small>
                </div>
            </div>
        </>
    );
};

export default Sidebar;