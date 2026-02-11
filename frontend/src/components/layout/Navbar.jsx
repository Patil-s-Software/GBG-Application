import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Logo from '../common/Logo';
import { getAvatar } from '../../util/avatarHelper';


const Navbar = ({ onToggleSidebar }) => {
    const { user, logout } = useAuth();
    
    // State to manage User Dropdown visibility manually
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    return (
        // UPDATE 1: Removed 'navbar-light bg-white'. Added 'bg-body-tertiary' for dark mode support.
        <nav className="navbar navbar-expand-lg bg-body-tertiary shadow-sm fixed-top px-3" style={{ height: '60px', zIndex: 1040 }}>
            <div className="container-fluid">
                
                {/* 1. Sidebar Toggle Button (Mobile Only) */}
                <button 
                    className="btn btn-outline-secondary d-lg-none me-3" 
                    type="button" 
                    onClick={onToggleSidebar}
                >
                    <i className="bi bi-list"></i>
                </button>

                {/* 2. Brand */}
                <Logo/>
                <span className="text-secondary fs-6">| Expense Tracker</span>
                {/* 3. Right Side: User Profile */}
                <div className="ms-auto d-flex align-items-center">
                    {user ? (
                        <div className="dropdown position-relative">
                            {/* User Button */}
                            {/* UPDATE 2: Changed 'btn-light' to 'btn-outline-secondary border-0' so it looks good in dark mode */}
                            <button 
                                className={`btn btn-outline-secondary border-0 dropdown-toggle d-flex align-items-center gap-2 ${isDropdownOpen ? 'show' : ''}`} 
                                type="button" 
                                id="userDropdown" 
                                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                aria-expanded={isDropdownOpen}
                            >
                                <div className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center" style={{ width: '32px', height: '32px' }}>
                                    {getAvatar(user?.avatar_url) || (user?.full_name ? user.full_name[0].toUpperCase() : 'U')}
                                </div>
                                {/* UPDATE 3: Removed 'text-dark' so text turns white in dark mode */}
                                <span className="d-none d-md-block small fw-bold">
                                    {user.full_name || "User"}
                                </span>
                            </button>

                            {/* Dropdown Menu */}
                            <ul 
                                className={`dropdown-menu dropdown-menu-end ${isDropdownOpen ? 'show' : ''}`} 
                                aria-labelledby="userDropdown"
                                style={{ position: 'absolute', right: 0 }} 
                            >
                                <li><span className="dropdown-item-text text-muted small">{user.email}</span></li>
                                <li><hr className="dropdown-divider" /></li>
                                <li>
                                    <Link 
                                        className="dropdown-item" 
                                        to="/settings"
                                        onClick={() => setIsDropdownOpen(false)}
                                    >
                                        Settings
                                    </Link>
                                </li>
                                <li>
                                    <button 
                                        className="dropdown-item text-danger" 
                                        onClick={() => {
                                            logout();
                                            setIsDropdownOpen(false);
                                        }}
                                    >
                                        Logout
                                    </button>
                                </li>
                            </ul>
                        </div>
                    ) : (
                        <Link to="/login" className="btn btn-primary btn-sm">Login</Link>
                    )}
                </div>
            </div>
            
            {/* Click outside listener */}
            {isDropdownOpen && (
                <div 
                    className="position-fixed top-0 start-0 w-100 h-100 bg-transparent" 
                    style={{ zIndex: 10 }}
                    onClick={() => setIsDropdownOpen(false)}
                ></div>
            )}
        </nav>
    );
};

export default Navbar;