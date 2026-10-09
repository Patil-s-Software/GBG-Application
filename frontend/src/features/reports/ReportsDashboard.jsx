import React, { useState, useEffect } from 'react';
import { 
    PieChart, Pie, Cell, 
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';
import GlassCard from '../../components/common/Modal/GlassCard';

// --- BASE DUMMY DATA ---
const baseCategoryData = [
    { name: 'Housing', value: 12000, color: '#0d6efd' },       
    { name: 'Food & Bev', value: 8500, color: '#ffc107' },    
    { name: 'Transport', value: 3200, color: '#198754' },     
    { name: 'Lifestyle', value: 4000, color: '#0dcaf0' },     
    { name: 'Health', value: 1500, color: '#dc3545' },        
];

const baseMonthlyTrend = [
    { month: 'May', amount: 15400 },
    { month: 'Jun', amount: 18200 },
    { month: 'Jul', amount: 16500 },
    { month: 'Aug', amount: 21000 },
    { month: 'Sep', amount: 14800 },
    { month: 'Oct', amount: 9200 }, 
];

const baseGroupSpend = [
    { groupName: 'Flatmates', amount: 18500 },
    { groupName: 'Goa Trip', amount: 12400 },
    { groupName: 'Office Friends', amount: 4200 },
    { groupName: 'Weekend Party', amount: 3100 },
];

// Custom Tooltip component
const CustomCurrencyTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-white p-3 rounded-3 shadow border border-light">
                <p className="fw-bold mb-1 text-muted small text-uppercase">{label || payload[0].name}</p>
                <p className="mb-0 fs-5 fw-bold" style={{ color: payload[0].payload.color || 'var(--bs-primary)' }}>
                    ₹{Number(payload[0].value).toLocaleString('en-IN')}
                </p>
            </div>
        );
    }
    return null;
};

const ReportsDashboard = () => {
    // --- NEW: FILTER STATES ---
    const [viewType, setViewType] = useState('MY_SHARE'); // 'MY_SHARE' or 'TOTAL_BILL'
    const [timeSpan, setTimeSpan] = useState('6M');       // '1M', '3M', '6M', '1Y', 'ALL'
    const [isLoading, setIsLoading] = useState(false);

    // Chart Data States
    const [categoryData, setCategoryData] = useState(baseCategoryData);
    const [monthlyTrend, setMonthlyTrend] = useState(baseMonthlyTrend);
    const [groupSpend, setGroupSpend] = useState(baseGroupSpend);

    // --- API FETCH SIMULATION ---
    useEffect(() => {
        setIsLoading(true);
        
        // TODO: Replace this timeout with your actual Axios call later:
        // const res = await api.get(`/api/analytics?timeSpan=${timeSpan}&viewType=${viewType}`);
        
        const timer = setTimeout(() => {
            // SIMULATING BACKEND BEHAVIOR: 
            // If viewing "Total Bill", the amounts are roughly 2.5x higher
            const multiplier = viewType === 'TOTAL_BILL' ? 2.5 : 1;

            // Apply multiplier (and a slight random variation to simulate real data changes)
            setCategoryData(baseCategoryData.map(d => ({ ...d, value: d.value * multiplier })));
            setMonthlyTrend(baseMonthlyTrend.map(d => ({ ...d, amount: d.amount * multiplier })));
            setGroupSpend(baseGroupSpend.map(d => ({ ...d, amount: d.amount * multiplier })));
            
            setIsLoading(false);
        }, 400); // 400ms fake loading delay

        return () => clearTimeout(timer);
    }, [viewType, timeSpan]); // Refetch whenever these filters change

    const totalSpent = monthlyTrend.reduce((sum, item) => sum + item.amount, 0);

    return (
        <div className="container-fluid py-4 animate-fade-in">
            
            {/* --- HEADER & GLOBAL CONTROLS --- */}
            <div className="d-flex flex-column flex-xl-row justify-content-between align-items-xl-end mb-4 gap-3">
                
                <div>
                    <h2 className="fw-bold mb-1">My Analytics</h2>
                    <p className="text-muted mb-0">Track where your money is going.</p>
                </div>
                
                <div className="d-flex flex-column flex-md-row align-items-md-center gap-3">
                    {/* 1. VIEW TYPE TOGGLE (Pill shape) */}
                    <div className="bg-body-tertiary rounded-pill p-1 d-inline-flex border shadow-sm">
                        <button 
                            className={`btn btn-sm rounded-pill px-4 fw-medium transition-all ${viewType === 'MY_SHARE' ? 'btn-primary shadow-sm' : 'btn-transparent text-muted'}`}
                            onClick={() => setViewType('MY_SHARE')}
                            style={{ border: 'none' }}
                        >
                            My Share
                        </button>
                        <button 
                            className={`btn btn-sm rounded-pill px-4 fw-medium transition-all ${viewType === 'TOTAL_BILL' ? 'btn-primary shadow-sm' : 'btn-transparent text-muted'}`}
                            onClick={() => setViewType('TOTAL_BILL')}
                            style={{ border: 'none' }}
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
            <div style={{ opacity: isLoading ? 0.5 : 1, transition: 'opacity 0.3s ease' }}>
                <div className="row g-4">
                    
                    {/* TOTAL SPEND CARD (Full Width on mobile, 1/3 on desktop) */}
                    <div className="col-lg-4">
                        <GlassCard padding="p-4 h-100 d-flex flex-column justify-content-center">
                            <div className="d-flex align-items-center gap-4">
                                <div className="bg-primary-subtle text-primary rounded-circle d-flex align-items-center justify-content-center flex-shrink-0" style={{ width: '56px', height: '56px' }}>
                                    <i className="bi bi-wallet2 fs-3"></i>
                                </div>
                                <div>
                                    <small className="text-uppercase fw-bold text-muted d-block mb-1" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>
                                        {viewType === 'MY_SHARE' ? 'My Total Outflow' : 'Total Group Receipts'}
                                    </small>
                                    <h2 className="fw-bold text-body-emphasis mb-0">
                                        ₹{totalSpent.toLocaleString('en-IN')}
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
                                <ResponsiveContainer>
                                    <BarChart data={monthlyTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e0e0e0" />
                                        <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#6c757d', fontSize: 12 }} dy={10} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6c757d', fontSize: 12 }} tickFormatter={(val) => `₹${val/1000}k`} />
                                        <Tooltip content={<CustomCurrencyTooltip />} cursor={{ fill: 'rgba(0,0,0,0.04)' }} />
                                        <Bar dataKey="amount" fill="#0d6efd" radius={[6, 6, 0, 0]} barSize={40} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </GlassCard>
                    </div>

                    {/* CATEGORY BREAKDOWN */}
                    <div className="col-lg-6">
                        <GlassCard padding="p-4 h-100">
                            <h5 className="fw-bold mb-4">Spend by Category</h5>
                            <div style={{ width: '100%', height: 300 }}>
                                <ResponsiveContainer>
                                    <PieChart>
                                        <Pie 
                                            data={categoryData} 
                                            dataKey="value" 
                                            nameKey="name" 
                                            cx="50%" 
                                            cy="50%" 
                                            innerRadius={80} 
                                            outerRadius={110} 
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
                            </div>
                            <div className="d-flex flex-wrap justify-content-center gap-3 mt-2">
                                {categoryData.map(cat => (
                                    <div key={cat.name} className="d-flex align-items-center gap-2 small">
                                        <div className="rounded-circle" style={{ width: '10px', height: '10px', backgroundColor: cat.color }}></div>
                                        <span className="text-muted fw-medium">{cat.name}</span>
                                    </div>
                                ))}
                            </div>
                        </GlassCard>
                    </div>

                    {/* GROUP COMPARISON */}
                    <div className="col-lg-6">
                        <GlassCard padding="p-4 h-100">
                            <h5 className="fw-bold mb-4">Top Groups by Spend</h5>
                            <div style={{ width: '100%', height: 300 }}>
                                <ResponsiveContainer>
                                    <BarChart data={groupSpend} layout="vertical" margin={{ top: 0, right: 20, left: 20, bottom: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e0e0e0" />
                                        <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: '#6c757d', fontSize: 12 }} tickFormatter={(val) => `₹${val/1000}k`} />
                                        <YAxis dataKey="groupName" type="category" axisLine={false} tickLine={false} tick={{ fill: '#495057', fontSize: 13, fontWeight: 500 }} width={100} />
                                        <Tooltip content={<CustomCurrencyTooltip />} cursor={{ fill: 'rgba(0,0,0,0.04)' }} />
                                        <Bar dataKey="amount" fill="#20c997" radius={[0, 6, 6, 0]} barSize={24} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </GlassCard>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default ReportsDashboard;