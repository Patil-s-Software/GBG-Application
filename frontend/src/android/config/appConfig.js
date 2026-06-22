/**
 * Global Application Configuration Hub
 * Decouples infrastructure values from UI and background business logic.
 */
export const APP_CONFIG = {
  // OTA Update Engine System Settings
  UPDATER: {
    ENABLED: true, // Master toggle to completely turn off update logic if needed
    CHECK_URL: "https://gbg-updates.pages.dev/version.json",
    DEFAULT_APP_NAME: "GBG",
    PLATFORMS: ['android'], // Platforms where update checking is strictly enforced
    CACHE_STRATEGY: 'no-store',
  },
  
  // You can house other global infrastructure references here in the future
  API: {
    TIMEOUT_MS: 10000,
  }
};