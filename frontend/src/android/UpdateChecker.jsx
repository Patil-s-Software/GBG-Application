import React, { createContext, useContext, useState, useEffect } from 'react';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { FileOpener } from '@capawesome-team/capacitor-file-opener';
import { Capacitor } from '@capacitor/core';
import { APP_CONFIG } from './config/appConfig'; // Adjust this path if necessary

const UpdateContext = createContext(null);
export const useUpdate = () => useContext(UpdateContext);

export const UpdateProvider = ({ children }) => {
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [updateInfo, setUpdateInfo] = useState(null);
  const [isDownloading, setIsDownloading] = useState(false);

  // Hardcode your current app build version baseline here
  const CURRENT_VERSION = "1.0.0"; 

  const checkUpdates = async () => {
    // 1. Check if the master toggle is globally disabled
    if (!APP_CONFIG.UPDATER.ENABLED) return;

    // 2. Strict target platform verification
    const currentPlatform = Capacitor.getPlatform();
    if (!APP_CONFIG.UPDATER.PLATFORMS.includes(currentPlatform)) return;

    try {
      // 3. Verify if the user opted to snooze this update for 24 hours
      const snoozeUntil = localStorage.getItem('update_snoozed_until');
      if (snoozeUntil && Date.now() < parseInt(snoozeUntil, 10)) {
        console.log("Update logic currently snoozed until tomorrow.");
        return;
      }

      // 4. Fetch manifest using configured engine endpoints
      const response = await fetch(`${APP_CONFIG.UPDATER.CHECK_URL}?t=${Date.now()}`, {
        cache: APP_CONFIG.UPDATER.CACHE_STRATEGY
      });
      const data = await response.json();
      
      if (data.latestVersion !== CURRENT_VERSION) {
        setUpdateInfo(data);
        setUpdateAvailable(true);
      }
    } catch (error) {
      console.error("OTA Engine failed to resolve version metadata:", error);
    }
  };

  useEffect(() => {
    checkUpdates();
  }, []);

  const snoozeUpdate = () => {
    // Calculate precise 24-hour timestamp constraint
    const twentyFourHours = Date.now() + 24 * 60 * 60 * 1000;
    localStorage.setItem('update_snoozed_until', twentyFourHours.toString());
    setUpdateAvailable(false);
  };

  const installUpdate = async () => {
    if (!updateInfo?.downloadUrl) return;

    try {
      setIsDownloading(true);
      const filename = "app-update.apk";
      
      // Download file completely inside the application container (No native web browser redirection)
      const response = await fetch(updateInfo.downloadUrl);
      const blob = await response.blob();
      
      const reader = new FileReader();
      reader.readAsDataURL(blob);
      reader.onloadend = async () => {
        const base64data = reader.result.split(',')[1];
        
        // Write package to physical storage cache
        const fileResult = await Filesystem.writeFile({
          path: filename,
          data: base64data,
          directory: Directory.Cache
        });

        setIsDownloading(false);

        // Instantly invoke native Android installer layer over current context
        await FileOpener.openFile({
          path: fileResult.uri,
          mimeType: 'application/vnd.android.package-archive'
        });
      };

    } catch (error) {
      console.error("In-app background extraction execution failed:", error);
      setIsDownloading(false);
    }
  };

  return (
    <UpdateContext.Provider value={{ updateAvailable, updateInfo, isDownloading, installUpdate, snoozeUpdate }}>
      {children}
    </UpdateContext.Provider>
  );
};