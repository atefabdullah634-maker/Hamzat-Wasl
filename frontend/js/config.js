// Configuration
const API_BASE_URL = 'http://localhost/hamzat-wasl/backend/api';

const config = {
    apiEndpoints: {
        categories: `${API_BASE_URL}/categories.php`,
        phrases: `${API_BASE_URL}/phrases.php`,
        search: `${API_BASE_URL}/search.php`
    },
    animationSpeed: 1.0,
    showSubtitles: true,
    language: 'ar'
};

// Save settings to localStorage
function saveSettings() {
    localStorage.setItem('hamzat_wasl_settings', JSON.stringify(config));
}

// Load settings from localStorage
function loadSettings() {
    const saved = localStorage.getItem('hamzat_wasl_settings');
    if (saved) {
        Object.assign(config, JSON.parse(saved));
    }
}

loadSettings();
