// API Configuration
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

// Dummy mode is enabled by default so the app can run fully without backend API.
export const DUMMY_MODE = import.meta.env.VITE_DUMMY_MODE !== 'false';

// Debug settings
export const DEBUG = import.meta.env.VITE_DEBUG === 'true'; 