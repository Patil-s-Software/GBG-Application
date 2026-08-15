import React from 'react';

const ExpenseCategoryBreakdown = ({ 
    expenseItems, 
    handleItemChange, 
    addExpenseItemRow, 
    removeExpenseItemRow, 
    categoryTree, 
    mainCategoryKeys, 
    expenseToEdit 
}) => {
    return (
        <div className="d-flex flex-column gap-3">
            <div className="d-flex justify-content-between align-items-center">
                <label className="text-uppercase fw-semibold mb-0" style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                    Categories & Breakdown
                </label>
                {expenseItems.length === 1 && !expenseToEdit && (
                    <button type="button" className="btn btn-sm btn-outline-primary rounded-pill px-3" onClick={addExpenseItemRow}>
                        <i className="bi bi-plus-lg me-1"></i> Split into Categories
                    </button>
                )}
            </div>

            {expenseItems.map((item, index) => (
                <div key={index} className="p-3 border rounded bg-light-subtle d-flex flex-column gap-3 position-relative">
                    {expenseItems.length > 1 && (
                        <button 
                            type="button" 
                            className="btn-close position-absolute top-0 end-0 m-2" 
                            onClick={() => removeExpenseItemRow(index)}
                        ></button>
                    )}

                    <div className="row g-2">
                        <div className="col-md-6">
                            <label className="form-label small text-muted">Main Category</label>
                            <select 
                                className="form-select form-select-sm"
                                value={item.mainCategory}
                                onChange={(e) => handleItemChange(index, 'mainCategory', e.target.value)}
                                required
                            >
                                <option value="">Select Main Category...</option>
                                {mainCategoryKeys.map(mainCat => (
                                    <option key={mainCat} value={mainCat}>
                                        {mainCat.replace(/_/g, ' ')}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="col-md-6">
                            <label className="form-label small text-muted">Sub Category</label>
                            <select 
                                className="form-select form-select-sm"
                                value={item.subCategory}
                                onChange={(e) => handleItemChange(index, 'subCategory', e.target.value)}
                                disabled={!item.mainCategory}
                                required
                            >
                                <option value="">Select Sub Category...</option>
                                {item.mainCategory && categoryTree[item.mainCategory]?.map(subCat => (
                                    <option key={subCat} value={subCat}>
                                        {subCat.replace(/_/g, ' ')}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {expenseItems.length > 1 && (
                        <div className="row g-2">
                            <div className="col-md-6">
                                <label className="form-label small text-muted">Item Amount (₹)</label>
                                <input 
                                    type="number"
                                    className="form-control form-control-sm"
                                    placeholder="0.00"
                                    value={item.amount}
                                    onChange={(e) => handleItemChange(index, 'amount', e.target.value)}
                                    required
                                    step="any"
                                />
                            </div>
                        </div>
                    )}

                    <input 
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Receipt items notes (e.g. Aata, Rice, Soap)"
                        value={item.receiptItems}
                        onChange={(e) => handleItemChange(index, 'receiptItems', e.target.value)}
                    />
                </div>
            ))}
        </div>
    );
};

export default ExpenseCategoryBreakdown;