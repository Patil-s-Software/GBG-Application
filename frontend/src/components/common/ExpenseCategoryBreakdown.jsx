import React, { useState, useRef, useEffect } from 'react';

// Helper to grab the correct icon for the selected category
const getCategoryIcon = (category) => {
    switch (category) {
        case 'FOOD_AND_BEVERAGES': return 'bi-cup-hot-fill text-warning';
        case 'HOUSING': return 'bi-house-door-fill text-primary';
        case 'TRANSPORTATION': return 'bi-car-front-fill text-success';
        case 'LIFESTYLE_AND_ENTERTAINMENT': return 'bi-controller text-info';
        case 'HEALTH_AND_MEDICAL': return 'bi-heart-pulse-fill text-danger';
        default: return 'bi-tags-fill text-secondary';
    }
};

// Helper to format category text beautifully (Title Case)
const formatCategoryName = (name) => {
    if (!name) return '';
    return name.split('_')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ');
};

// --- CUSTOM PREMIUM DROPDOWN COMPONENT ---
const CustomDropdown = ({ value, options, onSelect, placeholder, disabled, showIcons }) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <div className="position-relative w-100" ref={dropdownRef}>
            {/* Dropdown Header (The clickable input) */}
            <div 
                className={`form-control border-0 bg-light d-flex align-items-center justify-content-between transition-all ${disabled ? 'opacity-50' : ''}`}
                style={{ 
                    borderRadius: '10px', 
                    padding: '10px 16px', 
                    cursor: disabled ? 'not-allowed' : 'pointer',
                    minHeight: '44px'
                }}
                onClick={() => !disabled && setIsOpen(!isOpen)}
            >
                <div className="d-flex align-items-center gap-2 overflow-hidden">
                    {showIcons && (
                        <i className={`bi fs-6 ${value ? getCategoryIcon(value) : 'bi-tag text-muted'}`}></i>
                    )}
                    <span className={`fw-medium text-truncate ${!value ? 'text-muted' : 'text-body-emphasis'}`}>
                        {value ? formatCategoryName(value) : placeholder}
                    </span>
                </div>
                <i className={`bi bi-chevron-down text-muted transition-all ${isOpen ? 'transform-rotate-180' : ''}`} style={{ fontSize: '0.8rem', transition: 'transform 0.3s ease' }}></i>
            </div>

            {/* Dropdown Menu */}
            {isOpen && !disabled && (
                <div 
                    className="position-absolute w-100 bg-white shadow rounded-3 mt-1 py-1 border overflow-auto animate-fade-in"
                    style={{ zIndex: 1000, maxHeight: '220px', top: '100%' }}
                >
                    {options.map(option => (
                        <div 
                            key={option}
                            className={`d-flex align-items-center gap-2 px-3 py-2 cursor-pointer dropdown-item-custom ${value === option ? 'bg-primary-subtle text-primary fw-bold' : 'text-body-emphasis'}`}
                            style={{ cursor: 'pointer', transition: 'background-color 0.2s ease' }}
                            onClick={() => {
                                onSelect(option);
                                setIsOpen(false);
                            }}
                            onMouseEnter={(e) => {
                                if (value !== option) e.currentTarget.classList.add('bg-light');
                            }}
                            onMouseLeave={(e) => {
                                if (value !== option) e.currentTarget.classList.remove('bg-light');
                            }}
                        >
                            {showIcons && <i className={getCategoryIcon(option)}></i>}
                            <span style={{ fontSize: '0.95rem' }}>{formatCategoryName(option)}</span>
                            {value === option && <i className="bi bi-check2 ms-auto"></i>}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

// --- MAIN CATEGORY COMPONENT ---
const ExpenseCategoryBreakdown = ({ 
    mainCategory, 
    setMainCategory, 
    subCategory, 
    setSubCategory,
    receiptItems,
    setReceiptItems,
    categoryTree, 
    mainCategoryKeys 
}) => {
    
    const handleMainCategoryChange = (val) => {
        setMainCategory(val);
        setSubCategory(''); // Auto-reset subcategory when main changes
    };

    return (
        <div className="d-flex flex-column gap-2 mt-1">
            <label className="text-uppercase fw-semibold mb-0 d-flex align-items-center gap-2" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', letterSpacing: '0.5px' }}>
                <i className="bi bi-grid-fill"></i> Categorize Expense
            </label>

            {/* Main Container Card */}
            <div className="bg-white p-3 rounded-4 border shadow-sm transition-all">
                
                <div className="row g-3">
                    {/* Main Category Custom Dropdown */}
                    <div className="col-md-6">
                        <label className="form-label small fw-bold text-muted mb-1">Main Category</label>
                        <CustomDropdown 
                            value={mainCategory}
                            options={mainCategoryKeys}
                            onSelect={handleMainCategoryChange}
                            placeholder="Select category..."
                            showIcons={true}
                        />
                    </div>

                    {/* Sub Category Custom Dropdown */}
                    <div className="col-md-6">
                        <label className="form-label small fw-bold text-muted mb-1">Sub Category</label>
                        <CustomDropdown 
                            value={subCategory}
                            options={mainCategory ? (categoryTree[mainCategory] || []) : []}
                            onSelect={setSubCategory}
                            placeholder="Select sub-category..."
                            disabled={!mainCategory}
                            showIcons={false}
                        />
                    </div>
                </div>

                {/* Receipt Items Input */}
                <div className="mt-3 pt-3" style={{ borderTop: '1px dashed rgba(0,0,0,0.1)' }}>
                    <label className="form-label small fw-bold text-muted mb-1 d-flex justify-content-between">
                        <span>Receipt Items Details</span>
                        <span className="text-secondary opacity-75" style={{ fontSize: '0.7rem', fontWeight: 'normal' }}>Optional</span>
                    </label>
                    <div className="position-relative">
                        <div className="position-absolute top-50 start-0 translate-middle-y ms-3">
                            <i className="bi bi-receipt text-muted opacity-75"></i>
                        </div>
                        <input 
                            type="text"
                            className="form-control border-0 bg-light shadow-none py-2 fw-medium"
                            style={{ paddingLeft: '2.5rem', borderRadius: '10px', color: 'var(--text-primary)' }}
                            placeholder="e.g. Aata, Rice, Soap, Milk..."
                            value={receiptItems}
                            onChange={(e) => setReceiptItems(e.target.value)}
                        />
                    </div>
                </div>

            </div>
        </div>
    );
};

export default ExpenseCategoryBreakdown;