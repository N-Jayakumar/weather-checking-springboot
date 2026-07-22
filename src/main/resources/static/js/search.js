/**
 * ============================================================
 * WeatherPro — Search Module
 * ============================================================
 * Autocomplete search with:
 * - Debounced API calls (300 ms)
 * - Keyboard navigation (↑ ↓ Enter Escape)
 * - Recent searches stored in localStorage
 * - Global shortcut: "/" to focus search
 * ============================================================
 */

const SearchManager = {
    STORAGE_KEY: 'weatherpro-recent',
    MAX_RECENT: 8,
    DEBOUNCE_MS: 300,

    /* DOM elements */
    input: null,
    searchBtn: null,
    dropdown: null,

    /* State */
    debounceTimer: null,
    selectedIndex: -1,
    onSearch: null, // callback: (query: string) => void

    /**
     * Initialize search with a callback for when a search is triggered.
     * @param {Function} onSearchCallback - Called with the search query string
     */
    init(onSearchCallback) {
        this.onSearch = onSearchCallback;
        this.input = document.getElementById('searchInput');
        this.searchBtn = document.getElementById('searchBtn');
        this.dropdown = document.getElementById('searchDropdown');

        // Input events
        this.input.addEventListener('input', () => this.handleInput());
        this.input.addEventListener('keydown', (e) => this.handleKeydown(e));
        this.input.addEventListener('focus', () => this.handleFocus());

        // Search button
        this.searchBtn.addEventListener('click', () => this.handleSearchClick());

        // Close dropdown when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.search-wrapper')) {
                this.close();
            }
        });

        // Global keyboard shortcut: "/" to focus search
        document.addEventListener('keydown', (e) => {
            if (e.key === '/' && document.activeElement !== this.input) {
                e.preventDefault();
                this.input.focus();
            }
        });
    },

    /* --------------------------------------------------------
       Input Handler — debounces then calls autocomplete API
       -------------------------------------------------------- */
    handleInput() {
        clearTimeout(this.debounceTimer);
        const query = this.input.value.trim();

        if (query.length < 2) {
            this.showRecent();
            return;
        }

        this.debounceTimer = setTimeout(async () => {
            try {
                const results = await WeatherAPI.searchLocations(query);
                this.renderSuggestions(results);
            } catch (err) {
                console.error('Autocomplete error:', err);
                this.close();
            }
        }, this.DEBOUNCE_MS);
    },

    /* --------------------------------------------------------
       Keyboard Navigation
       -------------------------------------------------------- */
    handleKeydown(e) {
        const items = this.dropdown?.querySelectorAll('.dropdown-item');

        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault();
                if (!items || items.length === 0) return;
                this.selectedIndex = Math.min(this.selectedIndex + 1, items.length - 1);
                this.highlightItem(items);
                break;

            case 'ArrowUp':
                e.preventDefault();
                if (!items || items.length === 0) return;
                this.selectedIndex = Math.max(this.selectedIndex - 1, -1);
                this.highlightItem(items);
                break;

            case 'Enter':
                e.preventDefault();
                if (this.selectedIndex >= 0 && items?.[this.selectedIndex]) {
                    items[this.selectedIndex].click();
                } else {
                    this.handleSearchClick();
                }
                break;

            case 'Escape':
                this.close();
                this.input.blur();
                break;
        }
    },

    /* --------------------------------------------------------
       Focus Handler — shows recent searches when input is empty
       -------------------------------------------------------- */
    handleFocus() {
        if (this.input.value.trim().length < 2) {
            this.showRecent();
        }
    },

    /* --------------------------------------------------------
       Search Button Click
       -------------------------------------------------------- */
    handleSearchClick() {
        const query = this.input.value.trim();
        if (query && this.onSearch) {
            this.close();
            this.onSearch(query);
        }
    },

    /* --------------------------------------------------------
       Render API Suggestions
       -------------------------------------------------------- */
    renderSuggestions(results) {
        this.dropdown.innerHTML = ''; // Clear current contents

        if (!results || results.length === 0) {
            const emptyDiv = document.createElement('div');
            emptyDiv.className = 'dropdown-empty';
            
            const icon = document.createElement('i');
            icon.className = 'fas fa-search';
            
            const span = document.createElement('span');
            span.textContent = 'No locations found';
            
            emptyDiv.appendChild(icon);
            emptyDiv.appendChild(span);
            this.dropdown.appendChild(emptyDiv);
            
            this.open();
            return;
        }

        this.selectedIndex = -1;

        results.forEach((item, i) => {
            const regionStr = [item.region, item.country].filter(Boolean).join(', ');
            
            const itemDiv = document.createElement('div');
            itemDiv.className = 'dropdown-item';
            itemDiv.dataset.index = i;
            itemDiv.dataset.query = `${item.lat},${item.lon}`;
            itemDiv.dataset.name = item.name;
            
            const icon = document.createElement('i');
            icon.className = 'fas fa-location-dot dropdown-icon';
            
            const infoDiv = document.createElement('div');
            infoDiv.className = 'dropdown-info';
            
            const citySpan = document.createElement('span');
            citySpan.className = 'dropdown-city';
            citySpan.textContent = item.name;
            
            const regionSpan = document.createElement('span');
            regionSpan.className = 'dropdown-region';
            regionSpan.textContent = regionStr;
            
            infoDiv.appendChild(citySpan);
            infoDiv.appendChild(regionSpan);
            
            itemDiv.appendChild(icon);
            itemDiv.appendChild(infoDiv);
            
            this.dropdown.appendChild(itemDiv);
        });

        this.attachItemHandlers();
        this.open();
    },

    /* --------------------------------------------------------
       Show Recent Searches from localStorage
       -------------------------------------------------------- */
    showRecent() {
        const recent = this.getRecent();

        if (recent.length === 0) {
            this.close();
            return;
        }

        this.selectedIndex = -1;
        this.dropdown.innerHTML = '';

        const headerDiv = document.createElement('div');
        headerDiv.className = 'dropdown-header';
        
        const headerSpan = document.createElement('span');
        const headerIcon = document.createElement('i');
        headerIcon.className = 'fas fa-clock';
        headerSpan.appendChild(headerIcon);
        headerSpan.appendChild(document.createTextNode(' Recent Searches'));
        
        const clearBtn = document.createElement('button');
        clearBtn.className = 'clear-recent-btn';
        clearBtn.id = 'clearRecentBtn';
        clearBtn.textContent = 'Clear';
        
        headerDiv.appendChild(headerSpan);
        headerDiv.appendChild(clearBtn);
        this.dropdown.appendChild(headerDiv);

        recent.forEach((item, i) => {
            const itemDiv = document.createElement('div');
            itemDiv.className = 'dropdown-item';
            itemDiv.dataset.index = i;
            itemDiv.dataset.query = item.query;
            itemDiv.dataset.name = item.name;
            
            const icon = document.createElement('i');
            icon.className = 'fas fa-clock-rotate-left dropdown-icon';
            
            const infoDiv = document.createElement('div');
            infoDiv.className = 'dropdown-info';
            
            const citySpan = document.createElement('span');
            citySpan.className = 'dropdown-city';
            citySpan.textContent = item.name;
            
            const regionSpan = document.createElement('span');
            regionSpan.className = 'dropdown-region';
            regionSpan.textContent = item.fullText || '';
            
            infoDiv.appendChild(citySpan);
            infoDiv.appendChild(regionSpan);
            
            itemDiv.appendChild(icon);
            itemDiv.appendChild(infoDiv);
            
            this.dropdown.appendChild(itemDiv);
        });

        this.attachItemHandlers();

        // Clear-all button
        document.getElementById('clearRecentBtn')?.addEventListener('click', (e) => {
            e.stopPropagation();
            this.clearRecent();
            this.close();
        });

        this.open();
    },

    /* --------------------------------------------------------
       Attach click handlers to dropdown items
       -------------------------------------------------------- */
    attachItemHandlers() {
        this.dropdown.querySelectorAll('.dropdown-item').forEach((el) => {
            el.addEventListener('click', () => {
                const query = el.dataset.query;
                const name = el.dataset.name;
                const region = el.querySelector('.dropdown-region')?.textContent || '';

                this.input.value = name;
                this.close();
                this.addRecent({ name, query, fullText: region });

                if (this.onSearch) this.onSearch(query);
            });
        });
    },

    /* --------------------------------------------------------
       Highlight the currently selected dropdown item
       -------------------------------------------------------- */
    highlightItem(items) {
        items.forEach((item, i) => {
            item.classList.toggle('highlighted', i === this.selectedIndex);
        });

        // Scroll highlighted item into view
        if (this.selectedIndex >= 0 && items[this.selectedIndex]) {
            items[this.selectedIndex].scrollIntoView({ block: 'nearest' });
        }
    },

    /* ---- Dropdown visibility ---- */
    open()  { this.dropdown?.classList.remove('hidden'); },
    close() { this.dropdown?.classList.add('hidden'); this.selectedIndex = -1; },

    /* --------------------------------------------------------
       Recent Searches — localStorage CRUD
       -------------------------------------------------------- */
    getRecent() {
        try {
            return JSON.parse(localStorage.getItem(this.STORAGE_KEY)) || [];
        } catch {
            return [];
        }
    },

    addRecent(item) {
        let recent = this.getRecent();
        // Remove duplicate if exists
        recent = recent.filter((r) => r.query !== item.query);
        // Prepend new item
        recent.unshift(item);
        // Enforce max
        if (recent.length > this.MAX_RECENT) recent = recent.slice(0, this.MAX_RECENT);
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(recent));
    },

    clearRecent() {
        localStorage.removeItem(this.STORAGE_KEY);
    }
};
