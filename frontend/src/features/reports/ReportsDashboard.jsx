import React, { useState, useEffect } from 'react';
import { 
    PieChart, Pie, Cell, 
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';
import GlassCard from '../../components/common/Modal/GlassCard';
import { getDashboardAnalytics } from '../../services/analyticsService';

// Custom Tooltip component
const CustomCurrencyTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div 
                className="p-3 rounded-3 shadow" 
                style={{ 
                    // Frosted transparent finish that dynamically uses your glass variables
                    background: 'var(--glass-bg, rgba(255, 255, 255, 0.45))', 
                    backdropFilter: 'blur(12px)',
                    WebkitBackdropFilter: 'blur(12px)', // iOS compatibility
                    border: '1px solid var(--glass-border, rgba(255, 255, 255, 0.18))',
                    minWidth: '150px'
                }}
            >
                <p className="fw-bold mb-1 text-muted small text-uppercase" style={{ letterSpacing: '0.5px' }}>
                    {label || payload[0].name}
                </p>
                <h4 className="mb-0 fw-bold" style={{ color: payload[0].payload.color || 'var(--bs-primary)' }}>
                    ₹{Number(payload[0].value).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </h4>
            </div>
        );
    }
    return null;
};

const ReportsDashboard = () => {
    // --- FILTER STATES ---
    const [viewType, setViewType] = useState('MY_SHARE'); // 'MY_SHARE' or 'TOTAL_BILL'
    const [timeSpan, setTimeSpan] = useState('6M');       // '1M', '3M', '6M', '1Y', 'ALL'
    const [isLoading, setIsLoading] = useState(true);

    // --- CHART DATA STATES ---
    const [totalSpent, setTotalSpent] = useState(0);
    const [categoryData, setCategoryData] = useState([]);
    const [subCategoryData, setSubCategoryData] = useState([]);
    const [monthlyTrend, setMonthlyTrend] = useState([]);
    const [groupSpend, setGroupSpend] = useState([]);

    // --- FETCH ACTUAL API DATA ---
    useEffect(() => {
        const fetchAnalytics = async () => {
            setIsLoading(true);
            try {
                const data = await getDashboardAnalytics(timeSpan, viewType);
                
                // Map the backend DTO exactly as we defined it in Java
                setTotalSpent(data.totalSpent || 0);
                setCategoryData(data.categoryData || []);
                setSubCategoryData(data.subCategoryData || []);
                setMonthlyTrend(data.monthlyTrend || []);
                setGroupSpend(data.groupSpend || []);
                
            } catch (error) {
                console.error("Failed to load analytics dashboard data.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchAnalytics();
    }, [viewType, timeSpan]); // Refetch whenever a filter changes

    return (
        <div className="container-fluid py-4 animate-fade-in">
            
            {/* --- HEADER & GLOBAL CONTROLS --- */}
            <div className="d-flex flex-column flex-xl-row justify-content-between align-items-xl-end mb-4 gap-3">
                
                <div>
                    <h2 className="fw-bold mb-1">My Analytics</h2>
                    <p className="text-muted mb-0">Track where your money is going.</p>
                </div>
                
                <div className="d-flex flex-column flex-md-row align-items-md-center gap-3">
                    {/* 1. VIEW TYPE TOGGLE */}
                    <div className="bg-body-tertiary rounded-pill p-1 d-inline-flex border shadow-sm">
                        <button 
                            className={`btn btn-sm rounded-pill px-4 fw-medium transition-all ${viewType === 'MY_SHARE' ? 'btn-primary shadow-sm' : 'btn-transparent text-muted'}`}
                            onClick={() => setViewType('MY_SHARE')}
                            style={{ border: 'none' }}
                            disabled={isLoading}
                        >
                            My Share
                        </button>
                        <button 
                            className={`btn btn-sm rounded-pill px-4 fw-medium transition-all ${viewType === 'TOTAL_BILL' ? 'btn-primary shadow-sm' : 'btn-transparent text-muted'}`}
                            onClick={() => setViewType('TOTAL_BILL')}
                            style={{ border: 'none' }}
                            disabled={isLoading}
                        >
                            Total Bill
                        </button>
                    </div>

                    {/* 2. TIME SPAN DROPDOWN */}
                    <div className="position-relative shadow-sm rounded-pill">
                        <select 
                            className="form-select bg-white border fw-medium py-2 ps-3 pe-5 rounded-pill" 
                            style={{ cursor: 'pointer', color: 'var(--text-primary)', minWidth: '150px' }}
                            value={timeSpan}
                            onChange={(e) => setTimeSpan(e.target.value)}
                            disabled={isLoading}
                        >
                            <option value="1M">Last 1 Month</option>
                            <option value="3M">Last 3 Months</option>
                            <option value="6M">Last 6 Months</option>
                            <option value="1Y">This Year</option>
                            <option value="ALL">All Time</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* --- METRICS & CHARTS --- */}
            <div style={{ opacity: isLoading ? 0.5 : 1, transition: 'opacity 0.3s ease', pointerEvents: isLoading ? 'none' : 'auto' }}>
                <div className="row g-4">
                    
                    {/* TOTAL SPEND CARD */}
                    <div className="col-lg-4">
                        <GlassCard padding="p-4 h-100 d-flex flex-column justify-content-center">
                            <div className="d-flex align-items-center gap-4">
                                <div className="bg-primary-subtle text-primary rounded-circle d-flex align-items-center justify-content-center flex-shrink-0" style={{ width: '56px', height: '56px' }}>
                                    {isLoading ? (
                                        <div className="spinner-border spinner-border-sm" role="status"></div>
                                    ) : (
                                        <i className="bi bi-wallet2 fs-3"></i>
                                    )}
                                </div>
                                <div>
                                    <small className="text-uppercase fw-bold text-muted d-block mb-1" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>
                                        {viewType === 'MY_SHARE' ? 'My Total Outflow' : 'Total Group Receipts'}
                                    </small>
                                    <h2 className="fw-bold text-body-emphasis mb-0">
                                        ₹{Number(totalSpent).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </h2>
                                </div>
                            </div>
                        </GlassCard>
                    </div>

                    {/* MONTHLY TREND */}
                    <div className="col-lg-8">
                        <GlassCard padding="p-4">
                            <div className="d-flex justify-content-between align-items-center mb-4">
                                <h5 className="fw-bold mb-0">Spending Trend</h5>
                            </div>
                            <div style={{ width: '100%', height: 250 }}>
                                {monthlyTrend.length > 0 ? (
                                    <ResponsiveContainer>
                                        <BarChart data={monthlyTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e0e0e0" />
                                            <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#6c757d', fontSize: 12 }} dy={10} />
                                            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6c757d', fontSize: 12 }} tickFormatter={(val) => `₹${val/1000}k`} />
                                            <Tooltip content={<CustomCurrencyTooltip />} cursor={{ fill: 'rgba(0,0,0,0.04)' }} />
                                            <Bar dataKey="amount" fill="#0d6efd" radius={[6, 6, 0, 0]} barSize={40} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <div className="d-flex align-items-center justify-content-center h-100 text-muted">No data for this period</div>
                                )}
                            </div>
                        </GlassCard>
                    </div>

                    {/* CATEGORY & SUB-CATEGORY BREAKDOWN */}
                    <div className="col-lg-6">
                        <GlassCard padding="p-4 h-100">
                            <h5 className="fw-bold mb-4">Spend by Category</h5>
                            
                            {/* Doughnut Chart */}
                            <div style={{ width: '100%', height: 250 }}>
                                {categoryData.length > 0 ? (
                                    <ResponsiveContainer>
                                        <PieChart>
                                            <Pie 
                                                data={categoryData} 
                                                dataKey="value" 
                                                nameKey="name" 
                                                cx="50%" 
                                                cy="50%" 
                                                innerRadius={65} 
                                                outerRadius={95} 
                                                paddingAngle={5}
                                                stroke="none"
                                            >
                                                {categoryData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                                ))}
                                            </Pie>
                                            <Tooltip content={<CustomCurrencyTooltip />} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <div className="d-flex align-items-center justify-content-center h-100 text-muted">No category data</div>
                                )}
                            </div>

                            {/* Legend */}
                            <div className="d-flex flex-wrap justify-content-center gap-3 mt-1 mb-4 pb-3 border-bottom border-light">
                                {categoryData.map(cat => (
                                    <div key={cat.name} className="d-flex align-items-center gap-2 small">
                                        <div className="rounded-circle" style={{ width: '10px', height: '10px', backgroundColor: cat.color }}></div>
                                        <span className="text-muted fw-medium">{cat.name}</span>
                                    </div>
                                ))}
                            </div>

                            {/* --- NEW: SUB-CATEGORY LEADERBOARD --- */}
                            <h6 className="fw-bold text-muted mb-3 small text-uppercase">Top 5 Specific Expenses</h6>
                            <div className="d-flex flex-column gap-2">
                                {subCategoryData.length > 0 ? (
                                    subCategoryData.map((subCat, index) => (
                                        <div key={index} className="d-flex justify-content-between align-items-center bg-body-tertiary p-2 px-3 rounded">
                                            <span className="fw-medium text-body-secondary">{subCat.name}</span>
                                            <span className="fw-bold text-body-emphasis">₹{Number(subCat.amount).toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-muted small text-center py-2">No sub-category data</div>
                                )}
                            </div>

                        </GlassCard>
                    </div>

                    {/* GROUP COMPARISON */}
                    <div className="col-lg-6">
                        <GlassCard padding="p-4 h-100">
                            <h5 className="fw-bold mb-4">Top Groups by Spend</h5>
                            <div style={{ width: '100%', height: 350 }}>
                                {groupSpend.length > 0 ? (
                                    <ResponsiveContainer>
                                        <BarChart data={groupSpend} layout="vertical" margin={{ top: 0, right: 20, left: 30, bottom: 0 }}>
                                            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e0e0e0" />
                                            <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: '#6c757d', fontSize: 12 }} tickFormatter={(val) => `₹${val/1000}k`} />
                                            <YAxis dataKey="groupName" type="category" axisLine={false} tickLine={false} tick={{ fill: '#495057', fontSize: 13, fontWeight: 500 }} width={110} />
                                            <Tooltip content={<CustomCurrencyTooltip />} cursor={{ fill: 'rgba(0,0,0,0.04)' }} />
                                            <Bar dataKey="amount" fill="#20c997" radius={[0, 6, 6, 0]} barSize={24} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <div className="d-flex align-items-center justify-content-center h-100 text-muted">No group data for this period</div>
                                )}
                            </div>
                        </GlassCard>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default ReportsDashboard;