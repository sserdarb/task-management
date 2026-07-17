// Drop-in replacement for the subset of `firebase/app` this app uses.
// Vite aliases `firebase/app` → this module.
export function initializeApp(_config?: any) { return { name: '[DEFAULT]' }; }
export function getApp() { return { name: '[DEFAULT]' }; }
export function getApps() { return [{ name: '[DEFAULT]' }]; }
