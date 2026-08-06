import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Logo from '../common/Logo';
import ThemeToggle from '../common/ThemeToggle';
import { getAvatar } from '../../util/avatarHelper';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    return (
        <nav className="navbar navbar-expand-lg bg-body-tertiary shadow-sm fixed-top px-3" style={{ height: '60px', zIndex: 1040 }}>
            <div className="container-fluid d-flex justify-content-between align-items-center p-0">

                {/* 1. Left Side: Brand Logo */}
                <div className="d-flex align-items-center gap-2">
                    <Logo />
                    {/* Hidden on small mobile screens to keep the header clean */}
                    <span className="text-secondary fs-6 d-none d-sm-block">| Expense Tracker</span>
                </div>

                {/* 2. Right Side: Theme Toggle & User Profile */}
                <div className="ms-auto d-flex align-items-center gap-3">

                    <div className="d-lg-none">
                        <ThemeToggle showLabel={false} />
                    </div>

                    {user ? (
                        <div className="dropdown position-relative">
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
                                <span className="d-none d-md-block small fw-bold">
                                    {user.full_name || "User"}
                                </span>
                            </button>

                            <ul
                                className={`dropdown-menu dropdown-menu-end ${isDropdownOpen ? 'show' : ''}`}
                                aria-labelledby="userDropdown"
                                style={{ position: 'absolute', right: 0 }}
                            >
                                <li><span className="dropdown-item-text text-muted small">{user.email}</span></li>
                                <li><hr className="dropdown-divider" /></li>
                                <li>
                                    <Link className="dropdown-item" to="/settings" onClick={() => setIsDropdownOpen(false)}>
                                        Settings
                                    </Link>
                                </li>
                                <li>
                                    <button
                                        className="dropdown-item text-primary"
                                        onClick={() => {
                                            navigate('/feedback')
                                            setIsDropdownOpen(false);
                                        }}
                                    >
                                        Feedback
                                    </button>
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