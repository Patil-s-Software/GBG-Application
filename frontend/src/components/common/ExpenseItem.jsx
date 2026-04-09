import React from 'react';
import { Badge } from 'react-bootstrap';
import { categoryNameConverter } from '../../util/categoryConverter';

const ExpenseItem = ({ expense, onViewClick }) => {
    
    // Helper to format date for the list (Short format)
    const getListDate = (dateString) => {
        const date = new Date(dateString);
        return {
            day: date.getDate(),
            month: date.toLocaleString('default', { month: 'short' })
        };
    };

    const { day, month } = getListDate(expense.createdAt);

    return (
        <div className="list-group-item px-0 py-3 d-flex align-items-center bg-transparent border-bottom">
            {/* Date Box */}
            <div className="text-center me-3 text-muted" style={{ minWidth: '50px' }}>
                <div className="small text-uppercase fw-bold" style={{ fontSize: '0.7rem' }}>{month}</div>
                <div className="h4 mb-0 fw-bold text-body-dark">{day}</div>
            </div>

            {/* Icon */}
            <div className="me-3 d-flex align-items-center justify-content-center bg-body-tertiary rounded-circle shadow-sm" 
                 style={{ width: '48px', height: '48px', fontSize: '1.5rem' }}>
                {categoryNameConverter(expense.category)}
            </div>

            {/* Main Info (Clickable) */}
            <div className="flex-grow-1" style={{ cursor: 'pointer' }} onClick={() => onViewClick(expense)}>
                <div className="d-flex align-items-center gap-2 mb-1">
                    <h6 className="mb-0 fw-bold text-body-emphasis">{expense.description}</h6>
                    <Badge bg="light" text="secondary" className="border fw-normal d-none d-sm-inline-block">
                        {expense.category}
                    </Badge>
                </div>
                <div className="small text-muted">
                    <span className="fw-medium text-body-primary">{expense.payerName}</span> paid <span className="text-body-dark fw-bold">₹{expense.amount}</span>
                </div>
            </div>

            {/* View Button */}
            <div className="text-end ms-2">
                <button 
                    className="btn btn-sm btn-outline-primary rounded-pill px-3"
                    onClick={() => onViewClick(expense)}
                >
                    View
                </button>
            </div>
        </div>
    );
};

export default ExpenseItem;