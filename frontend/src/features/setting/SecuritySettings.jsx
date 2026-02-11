import React, { useState } from 'react';

const SecuritySettings = () => {
    const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });
    const [error, setError] = useState('');

    const handleUpdatePassword = (e) => {
        e.preventDefault();
        setError('');

        if (passwords.new !== passwords.confirm) {
            setError("New passwords do not match.");
            return;
        }
        if (passwords.new.length < 6) {
            setError("Password must be at least 6 characters.");
            return;
        }

        // Call API here...
        console.log("Updating password...");
    };

    return (
        <div className="card shadow-sm border-0 bg-body-tertiary">
            <div className="card-body p-4">
                <h5 className="fw-bold mb-4 text-body-emphasis">Security</h5>

                {error && <div className="alert alert-danger py-2 small">{error}</div>}

                <form onSubmit={handleUpdatePassword}>
                    <div className="mb-3">
                        <label className="form-label small fw-bold text-body-secondary">Current Password</label>
                        <input 
                            type="password" 
                            className="form-control"
                            value={passwords.current}
                            onChange={(e) => setPasswords({...passwords, current: e.target.value})}
                        />
                    </div>
                    <div className="row">
                        <div className="col-md-6 mb-3">
                            <label className="form-label small fw-bold text-body-secondary">New Password</label>
                            <input 
                                type="password" 
                                className="form-control"
                                value={passwords.new}
                                onChange={(e) => setPasswords({...passwords, new: e.target.value})}
                            />
                        </div>
                        <div className="col-md-6 mb-3">
                            <label className="form-label small fw-bold text-body-secondary">Confirm New Password</label>
                            <input 
                                type="password" 
                                className="form-control"
                                value={passwords.confirm}
                                onChange={(e) => setPasswords({...passwords, confirm: e.target.value})}
                            />
                        </div>
                    </div>

                    <div className="text-end mt-3">
                        <button type="submit" className="btn btn-warning text-dark">
                            Update Password
                        </button>
                    </div>
                </form>

                {/* Danger Zone */}
                <hr className="my-4" />
                <div className="bg-danger-subtle border border-danger rounded p-3">
                    <h6 className="text-danger fw-bold">Danger Zone</h6>
                    <p className="small text-body-secondary mb-2">Once you delete your account, there is no going back. Please be certain.</p>
                    <button disabled className="btn btn-sm btn-outline-danger bg-white">Delete Account</button>
                </div>
            </div>
        </div>
    );
};

export default SecuritySettings;