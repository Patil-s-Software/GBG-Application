import React from 'react';
import { useUpdate } from './UpdateChecker';
import { APP_CONFIG } from './config/appConfig'; // Adjust this path if necessary

export const UpdateModal = () => {
  const { updateAvailable, updateInfo, isDownloading, installUpdate, snoozeUpdate } = useUpdate();

  if (!updateAvailable) return null;

  return (
    <div style={styles.modalOverlay}>
      <div style={styles.modalCard}>
        <div style={styles.iconContainer}>✨</div>
        <h2 style={styles.title}>Update {APP_CONFIG.UPDATER.DEFAULT_APP_NAME}</h2>
        <div style={styles.versionTag}>Version {updateInfo?.latestVersion} Available</div>
        
        <div style={styles.notesContainer}>
          <h4 style={styles.notesHeader}>What's New:</h4>
          <p style={styles.releaseNotes}>
            {updateInfo?.releaseNotes || "This release contains performance enhancements and bug resolutions."}
          </p>
        </div>

        <div style={styles.actionContainer}>
          <button 
            onClick={installUpdate} 
            disabled={isDownloading} 
            style={styles.updateButton}
          >
            {isDownloading ? "Downloading Update..." : "Install Update Now"}
          </button>
          
          <button 
            onClick={snoozeUpdate} 
            disabled={isDownloading} 
            style={styles.laterButton}
          >
            Remind Me Later (1 Day)
          </button>
        </div>
      </div>
    </div>
  );
};

const styles = {
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.98)', // Premium dark distraction-free cover
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999999,
    padding: '20px',
    fontFamily: 'system-ui, -apple-system, sans-serif'
  },
  modalCard: {
    backgroundColor: '#ffffff',
    borderRadius: '20px',
    width: '100%',
    maxWidth: '380px',
    padding: '36px 24px',
    textAlign: 'center',
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center'
  },
  iconContainer: {
    fontSize: '54px',
    marginBottom: '16px'
  },
  title: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#0f172a',
    margin: '0 0 6px 0'
  },
  versionTag: {
    backgroundColor: '#f0fdf4',
    color: '#16a34a',
    padding: '6px 16px',
    borderRadius: '9999px',
    fontSize: '13px',
    fontWeight: '600',
    marginBottom: '24px',
    border: '1px solid #bbf7d0'
  },
  notesContainer: {
    textAlign: 'left',
    width: '100%',
    backgroundColor: '#f8fafc',
    padding: '16px',
    borderRadius: '12px',
    marginBottom: '24px',
    maxHeight: '140px',
    overflowY: 'auto'
  },
  notesHeader: {
    margin: '0 0 6px 0',
    fontSize: '13px',
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  },
  releaseNotes: {
    margin: 0,
    fontSize: '14px',
    color: '#334155',
    lineHeight: '1.6'
  },
  actionContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    width: '100%'
  },
  updateButton: {
    backgroundColor: '#4f46e5', // Indigo primary color profile
    color: '#ffffff',
    border: 'none',
    padding: '14px',
    borderRadius: '12px',
    fontWeight: '600',
    fontSize: '15px',
    cursor: 'pointer',
    width: '100%',
  },
  laterButton: {
    backgroundColor: 'transparent',
    color: '#94a3b8',
    border: 'none',
    padding: '12px',
    fontWeight: '500',
    fontSize: '14px',
    cursor: 'pointer',
    width: '100%',
  }
};