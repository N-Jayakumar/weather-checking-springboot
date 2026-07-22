/**
 * ============================================================
 * WeatherPro — Location Module
 * ============================================================
 * - GPS geolocation via navigator.geolocation (Promise-based)
 * - Favorite locations (localStorage CRUD, max 10)
 * - Favorites bar rendering with chip UI
 * ============================================================
 */

const LocationManager = {
    STORAGE_KEY: 'weatherpro-favorites',
    MAX_FAVORITES: 10,

    /* DOM elements */
    favoriteBtn: null,
    favoritesSection: null,
    favoritesList: null,

    /* State */
    currentLocation: null,  // { name, query, country }
    onFavoriteClick: null,  // callback: (query: string) => void

    /**
     * Initialize with a callback for when a favorite chip is clicked.
     * @param {Function} callback - Called with the location query string
     */
    init(callback) {
        this.onFavoriteClick = callback;
        this.favoriteBtn = document.getElementById('favoriteBtn');
        this.favoritesSection = document.getElementById('favoritesSection');
        this.favoritesList = document.getElementById('favoritesList');

        this.favoriteBtn?.addEventListener('click', () => this.toggleFavorite());
        this.renderFavorites();
    },

    /* ============================================================
       GPS Geolocation
       ============================================================ */

    /**
     * Get the user's current GPS coordinates.
     * @returns {Promise<{lat: number, lon: number}>}
     */
    getCurrentPosition() {
        return new Promise((resolve, reject) => {
            if (!('geolocation' in navigator)) {
                reject(new Error('Geolocation is not supported by your browser.'));
                return;
            }

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    resolve({
                        lat: position.coords.latitude,
                        lon: position.coords.longitude
                    });
                },
                (error) => {
                    const messages = {
                        [error.PERMISSION_DENIED]:
                            'Location permission denied. Please enable it in your browser settings.',
                        [error.POSITION_UNAVAILABLE]:
                            'Location information is unavailable.',
                        [error.TIMEOUT]:
                            'Location request timed out. Please try again.'
                    };
                    reject(new Error(messages[error.code] || 'Unable to get your location.'));
                },
                {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 300000 // Cache for 5 minutes
                }
            );
        });
    },

    /* ============================================================
       Current Location State (for favorite-btn toggling)
       ============================================================ */

    /**
     * Set the currently displayed location so the favorite button
     * can reflect whether it's already saved.
     * @param {{ name: string, query: string, country: string }} data
     */
    setCurrentLocation(data) {
        this.currentLocation = data;
        this.updateFavoriteBtn();
    },

    /** Toggle the current location in/out of favorites */
    toggleFavorite() {
        if (!this.currentLocation) return;

        if (this.isFavorite(this.currentLocation.query)) {
            this.removeFavorite(this.currentLocation.query);
        } else {
            this.addFavorite(this.currentLocation);
        }

        this.updateFavoriteBtn();
        this.renderFavorites();
    },

    /** Update the favorite button icon (filled ★ vs outline ☆) */
    updateFavoriteBtn() {
        if (!this.favoriteBtn || !this.currentLocation) return;
        const isFav = this.isFavorite(this.currentLocation.query);
        const icon = this.favoriteBtn.querySelector('i');
        if (icon) {
            icon.className = isFav ? 'fas fa-star' : 'far fa-star';
        }
        this.favoriteBtn.classList.toggle('active', isFav);
    },

    /* ============================================================
       Favorites — localStorage CRUD
       ============================================================ */

    /** @returns {Array} Saved favorite locations */
    getFavorites() {
        try {
            return JSON.parse(localStorage.getItem(this.STORAGE_KEY)) || [];
        } catch {
            return [];
        }
    },

    /** Check if a location is already in favorites */
    isFavorite(query) {
        return this.getFavorites().some((f) => f.query === query);
    },

    /** Add a location to favorites (max 10) */
    addFavorite(location) {
        let favorites = this.getFavorites();
        if (favorites.some((f) => f.query === location.query)) return;

        favorites.push({
            name: location.name,
            query: location.query,
            country: location.country || ''
        });

        // Enforce max limit
        if (favorites.length > this.MAX_FAVORITES) {
            favorites = favorites.slice(-this.MAX_FAVORITES);
        }

        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(favorites));
    },

    /** Remove a location from favorites by query string */
    removeFavorite(query) {
        const favorites = this.getFavorites().filter((f) => f.query !== query);
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(favorites));
    },

    /* ============================================================
       Render Favorites Bar
       ============================================================ */

    /** Render the clickable favorites chip bar */
    renderFavorites() {
        const favorites = this.getFavorites();

        // Hide entire section if no favorites
        if (favorites.length === 0) {
            this.favoritesSection?.classList.add('hidden');
            return;
        }

        this.favoritesSection?.classList.remove('hidden');

        this.favoritesList.innerHTML = favorites
            .map(
                (fav) => `
                <div class="favorite-chip" data-query="${fav.query}" title="${fav.name}, ${fav.country}">
                    <i class="fas fa-star"></i>
                    <span>${fav.name}</span>
                    <button class="favorite-remove" data-query="${fav.query}" title="Remove from favorites">
                        <i class="fas fa-xmark"></i>
                    </button>
                </div>`
            )
            .join('');

        // Click chip → load weather for that location
        this.favoritesList.querySelectorAll('.favorite-chip').forEach((chip) => {
            chip.addEventListener('click', (e) => {
                if (e.target.closest('.favorite-remove')) return; // Ignore remove-btn clicks
                if (this.onFavoriteClick) this.onFavoriteClick(chip.dataset.query);
            });
        });

        // Click remove button → delete favorite
        this.favoritesList.querySelectorAll('.favorite-remove').forEach((btn) => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.removeFavorite(btn.dataset.query);
                this.renderFavorites();
                this.updateFavoriteBtn();
            });
        });
    }
};
