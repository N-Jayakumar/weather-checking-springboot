/**
 * ============================================================
 * WeatherPro — API Module
 * ============================================================
 * Handles all WeatherAPI.com interactions with retry logic.
 *
 * SETUP INSTRUCTIONS:
 * 1. The API key is now securely handled by the Spring Boot backend.
 * 2. This frontend communicates exclusively with the local /api/weather endpoints.
 * ============================================================
 */

/* Custom error class for API-specific errors */
class APIError extends Error {
    /**
     * @param {number} status - HTTP status code
     * @param {string} message - Error description
     */
    constructor(status, message) {
        super(message);
        this.name = 'APIError';
        this.status = status;
    }
}

/**
 * WeatherAPI — Singleton object for all API interactions.
 * Uses WeatherAPI.com (free tier: current weather, 3-day forecast, search).
 */
const WeatherAPI = {

    BASE_URL: '/api/weather',
    MAX_RETRIES: 3,
    RETRY_DELAY_MS: 1000,

    /* --------------------------------------------------------
       Check whether a valid API key has been configured (Handled by Backend)
       -------------------------------------------------------- */
    isKeyConfigured() {
        return true; // The backend now handles API keys securely
    },

    /* --------------------------------------------------------
       Generic fetch wrapper with exponential-backoff retry.
       - Client errors (4xx) are thrown immediately (no retry).
       - Server/network errors are retried up to MAX_RETRIES.
       -------------------------------------------------------- */
    async fetchWithRetry(url, retries = this.MAX_RETRIES) {
        for (let attempt = 0; attempt < retries; attempt++) {
            try {
                const response = await fetch(url);

                if (!response.ok) {
                    let errorData = {};
                    try { errorData = await response.json(); } catch { /* ignore */ }
                    const msg = errorData?.error?.message || `HTTP ${response.status}`;
                    throw new APIError(response.status, msg);
                }

                return await response.json();
            } catch (error) {
                // Don't retry 4xx client errors — they won't self-resolve
                if (error instanceof APIError && error.status >= 400 && error.status < 500) {
                    throw error;
                }

                // Last attempt: propagate the error
                if (attempt === retries - 1) throw error;

                // Exponential back-off: 1 s → 2 s → 4 s
                const delay = this.RETRY_DELAY_MS * Math.pow(2, attempt);
                await new Promise(resolve => setTimeout(resolve, delay));
            }
        }
    },

    /* --------------------------------------------------------
       Fetch forecast (includes current weather, hourly,
       daily, astro data) — ONE call gets everything.
       @param {string} query - City name, lat/lon, or auto:ip
       @param {number} days  - Forecast days (free tier: max 3)
       -------------------------------------------------------- */
    async getForecast(query, days = 3) {
        const url =
            `${this.BASE_URL}` +
            `?city=${encodeURIComponent(query)}` +
            `&days=${days}`;
        return this.fetchWithRetry(url);
    },

    /* --------------------------------------------------------
       Search / Autocomplete — returns matching locations.
       @param {string} query - Partial city name (min 2 chars)
       -------------------------------------------------------- */
    async searchLocations(query) {
        const url =
            `${this.BASE_URL}/search` +
            `?query=${encodeURIComponent(query)}`;
        return this.fetchWithRetry(url);
    }
};
