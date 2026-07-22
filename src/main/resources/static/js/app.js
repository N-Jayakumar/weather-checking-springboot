/**
 * ============================================================
 * WeatherPro — Main App Controller
 * ============================================================
 * Orchestrates all modules, handles DOM initialization,
 * and manages global state (loading, errors).
 * ============================================================
 */

const App = {
    // DOM Elements
    mainContent: null,
    loadingOverlay: null,
    errorSection: null,
    apiKeyWarning: null,

    // State
    refreshInterval: null,
    REFRESH_RATE_MS: 10 * 60 * 1000, // 10 minutes

    /**
     * Initialize application
     */
    init() {
        this.mainContent = document.getElementById('mainContent');
        this.loadingOverlay = document.getElementById('loadingOverlay');
        this.errorSection = document.getElementById('errorSection');
        this.apiKeyWarning = document.getElementById('apiKeyWarning');

        // 1. Check API Key configuration
        if (!WeatherAPI.isKeyConfigured()) {
            this.showApiKeyWarning();
            ThemeManager.init(); // Still load theme so it looks nice
            return; // Halt initialization
        }

        // 2. Initialize modules
        ThemeManager.init();
        
        SearchManager.init((query) => {
            this.loadWeather(query);
        });
        
        LocationManager.init((query) => {
            this.loadWeather(query);
        });

        // 3. Setup event listeners
        document.getElementById('locationBtn')?.addEventListener('click', () => {
            this.handleGpsLocation();
        });

        document.getElementById('retryBtn')?.addEventListener('click', () => {
            const lastQuery = this.errorSection.dataset.lastQuery || 'New York';
            this.loadWeather(lastQuery);
        });

        // 4. Load initial data
        this.loadInitialWeather();

        // 5. Start auto-refresh
        this.startAutoRefresh();
    },

    /* ============================================================
       Data Loading
       ============================================================ */

    /**
     * Load initial weather (recent search -> GPS -> fallback to New York)
     */
    async loadInitialWeather() {
        const recent = SearchManager.getRecent();
        
        if (recent.length > 0) {
            // Load last searched city
            await this.loadWeather(recent[0].query, false);
        } else {
            // Fallback to a default city
            await this.loadWeather('New York', false);
        }
    },

    /**
     * Fetch and render weather data for a query
     * @param {string} query - Location query
     * @param {boolean} updateHistory - Whether to add to recent searches
     */
    async loadWeather(query, updateHistory = true) {
        if (!query) return;

        this.showLoading(true);
        this.hideError();
        this.apiKeyWarning?.classList.add('hidden');
        this.mainContent?.classList.add('hidden');

        try {
            // WeatherAPI returns everything in one call (current, hourly, daily)
            const data = await WeatherAPI.getForecast(query, 3);
            
            if (updateHistory) {
                const region = [data.location.region, data.location.country].filter(Boolean).join(', ');
                SearchManager.addRecent({
                    name: data.location.name,
                    query: `${data.location.lat},${data.location.lon}`,
                    fullText: region
                });
            }

            // Update GPS/favorite state
            LocationManager.setCurrentLocation({
                name: data.location.name,
                query: `${data.location.lat},${data.location.lon}`,
                country: data.location.country
            });

            // Update background theme based on weather
            this.updateBackground(data.current.condition.code, data.current.is_day);

            // Render all UI sections
            this.renderCurrentWeather(data);
            
            if (data.forecast?.forecastday) {
                ForecastRenderer.renderHourly(data.forecast.forecastday);
                ForecastRenderer.renderDaily(data.forecast.forecastday);
                ForecastRenderer.renderChart(data.forecast.forecastday);
            }

            this.mainContent?.classList.remove('hidden');

        } catch (error) {
            console.error('Weather load error:', error);
            this.showError(error, query);
        } finally {
            this.showLoading(false);
        }
    },

    /**
     * Handle the GPS location button click
     */
    async handleGpsLocation() {
        const btn = document.getElementById('locationBtn');
        if (btn) {
            btn.disabled = true;
            btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
        }

        try {
            const coords = await LocationManager.getCurrentPosition();
            const query = `${coords.lat},${coords.lon}`;
            await this.loadWeather(query);
        } catch (error) {
            alert(error.message); // Simple alert for GPS permission denied
        } finally {
            if (btn) {
                btn.disabled = false;
                btn.innerHTML = '<i class="fas fa-location-crosshairs"></i>';
            }
        }
    },

    /* ============================================================
       Rendering
       ============================================================ */

    /**
     * Render the main current weather card
     */
    renderCurrentWeather(data) {
        // Location
        document.getElementById('locName').textContent = data.location.name;
        document.getElementById('locCountry').textContent = 
            [data.location.region, data.location.country].filter(Boolean).join(', ');
        
        // Date time
        const localTime = new Date(data.location.localtime);
        document.getElementById('currentDateTime').textContent = localTime.toLocaleDateString('en-US', {
            weekday: 'long', month: 'short', day: 'numeric',
            hour: 'numeric', minute: '2-digit', hour12: true
        });

        // Main Weather
        const iconUrl = data.current.condition.icon.startsWith('//') 
            ? `https:${data.current.condition.icon}` 
            : data.current.condition.icon;
            
        document.getElementById('weatherIcon').src = iconUrl;
        document.getElementById('weatherIcon').alt = data.current.condition.text;
        
        document.getElementById('currentTemp').textContent = Math.round(data.current.temp_c);
        document.getElementById('weatherCondition').textContent = data.current.condition.text;
        document.getElementById('feelsLike').textContent = `Feels like ${Math.round(data.current.feelslike_c)}°C`;

        // Details Grid
        const updateDetail = (id, value) => {
            const el = document.getElementById(id);
            if (el) el.textContent = value;
        };

        updateDetail('detailHumidity', `${data.current.humidity}%`);
        updateDetail('detailWind', `${Math.round(data.current.wind_kph)} km/h ${data.current.wind_dir}`);
        updateDetail('detailPressure', `${data.current.pressure_mb} hPa`);
        updateDetail('detailVisibility', `${data.current.vis_km} km`);
        updateDetail('detailUV', data.current.uv);
        
        // Sunrise / Sunset (from first forecast day)
        if (data.forecast?.forecastday?.[0]?.astro) {
            const astro = data.forecast.forecastday[0].astro;
            updateDetail('detailSunrise', astro.sunrise);
            updateDetail('detailSunset', astro.sunset);
        }
    },

    /**
     * Update the body background gradient class based on weather condition
     * Uses WeatherAPI condition codes
     */
    updateBackground(code, isDay) {
        document.body.className = ThemeManager.isDark() ? 'dark-mode' : '';
        
        if (!isDay) {
            document.body.classList.add('weather-night');
            return;
        }

        // Mapping WeatherAPI condition codes to our CSS classes
        // Ref: https://www.weatherapi.com/docs/weather_conditions.json
        if (code === 1000) {
            document.body.classList.add('weather-sunny');
        } else if ([1003, 1006, 1009].includes(code)) {
            document.body.classList.add('weather-cloudy');
        } else if ([1030, 1135, 1147].includes(code)) {
            document.body.classList.add('weather-foggy');
        } else if ([1063, 1180, 1183, 1186, 1189, 1192, 1195, 1240, 1243, 1246].includes(code)) {
            document.body.classList.add('weather-rainy');
        } else if ([1087, 1273, 1276, 1279, 1282].includes(code)) {
            document.body.classList.add('weather-stormy');
        } else if ([1066, 1114, 1210, 1213, 1219, 1222, 1225, 1255, 1258].includes(code)) {
            document.body.classList.add('weather-snowy');
        } else {
            document.body.classList.add('weather-cloudy'); // default fallback
        }
    },

    /* ============================================================
       UI State Management
       ============================================================ */

    showLoading(show) {
        if (show) {
            this.loadingOverlay?.classList.remove('hidden');
            // Reset loader animation
            const bar = document.querySelector('.loader-bar-fill');
            if (bar) {
                bar.style.animation = 'none';
                bar.offsetHeight; /* trigger reflow */
                bar.style.animation = null; 
            }
        } else {
            this.loadingOverlay?.classList.add('hidden');
        }
    },

    showError(error, query) {
        this.mainContent?.classList.add('hidden');
        this.errorSection?.classList.remove('hidden');
        
        // Store query for the retry button
        if (this.errorSection) {
            this.errorSection.dataset.lastQuery = query;
        }

        const titleEl = document.getElementById('errorTitle');
        const msgEl = document.getElementById('errorMessage');

        if (error.status === 400 || error.message.toLowerCase().includes('no matching location')) {
            titleEl.textContent = 'City Not Found';
            msgEl.textContent = `We couldn't find any weather data for "${query}". Please check the spelling or try a different city.`;
        } else if (error.status === 401 || error.status === 403) {
            this.errorSection.classList.add('hidden');
            this.showApiKeyWarning();
        } else {
            titleEl.textContent = 'Oops! Something went wrong';
            msgEl.textContent = error.message || 'Unable to connect to the weather service. Please check your internet connection and try again.';
        }
    },

    hideError() {
        this.errorSection?.classList.add('hidden');
    },

    showApiKeyWarning() {
        this.mainContent?.classList.add('hidden');
        this.errorSection?.classList.add('hidden');
        this.apiKeyWarning?.classList.remove('hidden');
        this.showLoading(false);
    },

    /* ============================================================
       Auto-refresh
       ============================================================ */

    startAutoRefresh() {
        if (this.refreshInterval) clearInterval(this.refreshInterval);
        
        this.refreshInterval = setInterval(() => {
            const loc = LocationManager.currentLocation;
            if (loc && loc.query && !this.loadingOverlay?.classList.contains('hidden')) {
                // Silently refresh data without showing the loading overlay
                this.loadWeather(loc.query, false);
            }
        }, this.REFRESH_RATE_MS);
    }
};

// Boot the app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
