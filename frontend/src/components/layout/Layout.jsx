import React from 'react';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import BottomNav from './BottomNav'; // Import your new component
import { Outlet } from 'react-router-dom';

const Layout = () => {
    return (
        <div className="d-flex flex-column min-vh-100 bg-body">
            
            {/* Navbar (No longer needs sidebar toggle props) */}
            <Navbar />

            <div className="d-flex flex-grow-1" style={{ marginTop: '60px' }}>
                
                {/* Sidebar - Strictly forced to display only on lg (desktop) screens */}
                <div className="d-none d-lg-block" style={{ width: '250px', flexShrink: 0 }}>
                    <Sidebar isOpen={true} onClose={() => {}} />
                </div>

                {/* Main Content Area */}
                {/* Added padding-bottom to ensure the floating mobile nav doesn't cover content */}
                <main className="flex-grow-1 p-4 w-100">
                    <Outlet /> 
                </main>

            </div>

            {/* Mobile Bottom Navigation - Hidden on desktop */}
            <BottomNav />

        </div>
    );
};

export default Layout;