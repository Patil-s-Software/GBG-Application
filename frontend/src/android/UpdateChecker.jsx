import { useEffect } from 'react';
import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { APP_CONFIG } from '../android/config/appConfig';

const UpdateChecker = ({ onUpdateFound }) => {
  useEffect(() => {
    const fetchAppVersionAndCheck = async () => {
      if (!APP_CONFIG.UPDATER.ENABLED) return;
      if (!Capacitor.isNativePlatform()) return;
      if (!APP_CONFIG.UPDATER.PLATFORMS.includes(Capacitor.getPlatform())) return;

      try {
        const appInfo = await App.getInfo(); 
        const currentVersion = appInfo.version;

        const response = await fetch(APP_CONFIG.UPDATER.CHECK_URL, {
          cache: APP_CONFIG.UPDATER.CACHE_STRATEGY
        });
        
        if (!response.ok) return;
        const remoteData = await response.json();

        // We use the variables here now!
        if (isVersionOutdated(currentVersion, remoteData.latestVersion)) {
        onUpdateFound({
            latestVersion: remoteData.latestVersion,
            downloadUrl: remoteData.downloadUrl,
            releaseNotes: remoteData.releaseNotes
        });
}
      } catch (error) {
        console.error("Update check failed silently:", error);
      }
    };

    fetchAppVersionAndCheck();
  }, [onUpdateFound]);

  const isVersionOutdated = (current, latest) => {
    if (!current || !latest) return false;
    return current.localeCompare(latest, undefined, { numeric: true, sensitivity: 'base' }) < 0;
  };

  return null;
};

export default UpdateChecker;