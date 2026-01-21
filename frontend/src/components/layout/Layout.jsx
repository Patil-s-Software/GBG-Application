import React, { useState, useEffect } from 'react';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import { Outlet } from 'react-router-dom';

const Layout = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth >= 992);

    // Auto-handle resizing
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth >= 992) {
                setIsSidebarOpen(true); // Always open on desktop
            } else {
                setIsSidebarOpen(false); // Closed by default on mobile
            }
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    return (
        <div className="d-flex flex-column min-vh-100  bg-body">
            {/* 1. Navbar */}
            <Navbar onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />

            {/* 2. Main Container */}
            <div className="d-flex flex-grow-1" style={{ marginTop: '60px' }}> {/* Offset Navbar */}
                
                {/* Sidebar */}
                {/* On Desktop, we force it relative so it pushes content. On Mobile, it floats. */}
                <div className={`d-none d-lg-block ${isSidebarOpen ? '' : 'd-none'}`} style={{ width: '250px', flexShrink: 0 }}>
                    {/* Placeholder div to push content to the right */}
                </div>
                
                <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

                {/* Main Content Area */}
                <main className="flex-grow-1 p-4 w-100">
                    <Outlet /> {/* This renders Dashboard, Groups, etc. */}
                </main>
            </div>
        </div>
    );
};

export default Layout;