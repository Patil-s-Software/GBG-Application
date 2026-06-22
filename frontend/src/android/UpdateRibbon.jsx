import React from 'react';
import { APP_CONFIG } from '../android/config/appConfig';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

const UpdateRibbon = ({ latestVersion, downloadUrl, releaseNotes, onUpdateHandled }) => {
  if (!latestVersion) return null;

  const handleUpdateClick = () => {
    window.open(downloadUrl, '_system');
    if (onUpdateHandled) onUpdateHandled();
  };

  return (
    <div 
      className="alert alert-dark shadow-sm border-0 mx-2 my-2 p-3 d-flex align-items-center justify-content-between rounded-3" 
      style={{ backgroundColor: '#1a1d20', color: '#f8f9fa', zIndex: 1050 }}
    >
      <div className="d-flex align-items-center">
        {/* Dynamic application shorthand label pulled straight from config */}
        <div 
          className="d-flex align-items-center justify-content-center bg-primary text-white fw-bold rounded-circle me-3" 
          style={{ width: '45px', height: '45px', minWidth: '45px', fontSize: '14px' }}
        >
          {APP_CONFIG.UPDATER.DEFAULT_APP_NAME}
        </div>
        
        <div>
          <div className="d-flex align-items-center gap-2">
            <h6 className="alert-heading m-0 fw-bold text-white">New Update Available</h6>
            <span className="badge bg-primary text-white px-2 py-1" style={{ fontSize: '10px' }}>
              v{latestVersion}
            </span>
          </div>
          <p className="m-0 mt-1 text-muted small text-truncate" style={{ maxWidth: '250px' }}>
            {releaseNotes || "Performance enhancements and system updates are ready."}
          </p>
        </div>
      </div>

      <div>
        <button 
          type="button" 
          className="btn btn-primary btn-sm fw-bold px-3 py-2 rounded-2 text-nowrap"
          onClick={handleUpdateClick}
        >
          Update Now
        </button>
      </div>
    </div>
  );
};

export default UpdateRibbon;