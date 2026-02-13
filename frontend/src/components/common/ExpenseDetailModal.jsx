import React from 'react';
import { Modal, Button } from 'react-bootstrap';
import { categoryNameConverter } from '../../util/categoryConverter';

const ExpenseDetailModal = ({ show, onHide, expense }) => {
    if (!expense) return null;

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            weekday: 'short', year: 'numeric', month: 'short', day: 'numeric'
        });
    };

    return (
        <Modal show={show} onHide={onHide} centered>
            <Modal.Header closeButton className="border-0 pb-0">
                <Modal.Title className="fs-5 fw-bold">Expense Details</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                {/* Header Section: Icon & Amount */}
                <div className="text-center py-3 mb-3">
                    <div className="display-4 mb-2">
                        {categoryNameConverter(expense.category)}
                    </div>
                    <h2 className="fw-bold mb-0">₹{expense.amount}</h2>
                    <p className="text-muted">{expense.description}</p>
                </div>

                {/* Details Grid */}
                <div className="card bg-body-tertiary border-0 mb-3">
                    <div className="card-body">
                        <div className="row g-3">
                            <div className="col-6">
                                <small className="text-muted d-block mb-1">Paid By</small>
                                <span className="fw-medium text-primary">
                                    <i className="bi bi-person-fill me-1"></i>
                                    {expense.payerName}
                                </span>
                            </div>
                            <div className="col-6">
                                <small className="text-muted d-block mb-1">Date</small>
                                <span className="fw-medium">
                                    <i className="bi bi-calendar-event me-1"></i>
                                    {formatDate(expense.createdAt)}
                                </span>
                            </div>
                            <div className="col-6">
                                <small className="text-muted d-block mb-1">Category</small>
                                <span className="badge bg-white text-dark border">
                                    {expense.category}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Split Details (Optional) */}
                {expense.splits && expense.splits.length > 0 && (
                    <div className="mt-3">
                        <h6 className="fw-bold mb-2 small text-uppercase text-muted">Split Breakdown</h6>
                        <ul className="list-group list-group-flush">
                            {expense.splits.map((split, index) => (
                                <li key={index} className="list-group-item bg-transparent d-flex justify-content-between align-items-center px-0 py-2">
                                    <span>{split.userName || `User ${split.userId}`}</span>
                                    <span className={"text-muted"}>
                                        owes ₹{split.amountOwed}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </Modal.Body>
            <Modal.Footer className="border-0 pt-0">
                <Button variant="secondary" onClick={onHide} className="w-100">
                    Close
                </Button>
            </Modal.Footer>
        </Modal>
    );
};

export default ExpenseDetailModal;