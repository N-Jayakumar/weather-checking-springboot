/**
 * ============================================================
 * WeatherPro — Theme Module
 * ============================================================
 * Dark / Light mode toggle with:
 * - localStorage persistence
 * - System preference (prefers-color-scheme) detection
 * - Animated toggle icon (sun ↔ moon)
 * ============================================================
 */

const ThemeManager = {
    STORAGE_KEY: 'weatherpro-theme',
    toggleBtn: null,

    /**
     * Initialize the theme manager.
     * Reads saved preference → system preference → defaults to light.
     */
    init() {
        this.toggleBtn = document.getElementById('themeToggle');

        // 1. Check localStorage for a saved preference
        const saved = localStorage.getItem(this.STORAGE_KEY);

        if (saved) {
            this.apply(saved);
        } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
            // 2. Respect OS-level dark mode
            this.apply('dark');
        } else {
            this.apply('light');
        }

        // Toggle on click
        this.toggleBtn?.addEventListener('click', () => this.toggle());

        // Listen for OS theme changes (only when user hasn't set manually)
        window
            .matchMedia('(prefers-color-scheme: dark)')
            .addEventListener('change', (e) => {
                if (!localStorage.getItem(this.STORAGE_KEY)) {
                    this.apply(e.matches ? 'dark' : 'light');
                }
            });
    },

    /**
     * Apply a specific theme ('light' | 'dark').
     * @param {'light'|'dark'} theme
     */
    apply(theme) {
        document.body.classList.toggle('dark-mode', theme === 'dark');
        this.updateIcon(theme);
        localStorage.setItem(this.STORAGE_KEY, theme);

        // Dispatch custom event so other modules can react (e.g., Chart.js)
        window.dispatchEvent(new CustomEvent('themechange', { detail: { theme } }));
    },

    /** Toggle between dark ↔ light */
    toggle() {
        const isDark = document.body.classList.contains('dark-mode');
        this.apply(isDark ? 'light' : 'dark');
    },

    /**
     * Update the toggle button icon with a rotation animation.
     * @param {'light'|'dark'} theme
     */
    updateIcon(theme) {
        if (!this.toggleBtn) return;
        const icon = this.toggleBtn.querySelector('i');
        if (!icon) return;

        // Brief rotation animation
        this.toggleBtn.style.transform = 'rotate(360deg) scale(1.1)';
        setTimeout(() => {
            icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
            this.toggleBtn.style.transform = '';
        }, 150);
    },

    /** @returns {boolean} Whether dark mode is currently active */
    isDark() {
        return document.body.classList.contains('dark-mode');
    }
};
