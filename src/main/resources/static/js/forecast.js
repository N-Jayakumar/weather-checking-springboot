/**
 * ============================================================
 * WeatherPro — Forecast Module
 * ============================================================
 * - Hourly forecast (horizontal scrollable, next 24 h)
 * - Daily forecast (vertical list with temp bar)
 * - Temperature trend chart (Chart.js)
 * ============================================================
 */

const ForecastRenderer = {
    /** @type {Chart|null} Active Chart.js instance */
    chart: null,

    /* ============================================================
       Hourly Forecast — Scrollable Card Carousel
       ============================================================ */

    /**
     * Render next 24 hours as horizontal scrollable cards.
     * @param {Array} forecastDays - Array of forecastday objects from API
     */
    renderHourly(forecastDays) {
        const container = document.getElementById('hourlyScroll');
        if (!container) return;

        const now = new Date();
        const hours = [];

        // Collect future hours from all forecast days (up to 24)
        for (const day of forecastDays) {
            for (const hour of day.hour) {
                const hourDate = new Date(hour.time);
                if (hourDate > now && hours.length < 24) {
                    hours.push({
                        time: hourDate,
                        temp: Math.round(hour.temp_c),
                        icon: hour.condition.icon,
                        condition: hour.condition.text,
                        chanceOfRain: hour.chance_of_rain || 0
                    });
                }
            }
        }

        if (hours.length === 0) {
            container.innerHTML = '<p class="no-data">No hourly data available</p>';
            return;
        }

        container.innerHTML = ''; // clear

        hours.forEach((h, i) => {
            const timeStr = h.time.toLocaleTimeString('en-US', {
                hour: 'numeric',
                hour12: true
            });
            const iconUrl = h.icon.startsWith('//') ? `https:${h.icon}` : h.icon;

            const card = document.createElement('div');
            card.className = 'hourly-card';
            card.style.animationDelay = `${i * 0.04}s`;

            const timeSpan = document.createElement('span');
            timeSpan.className = 'hourly-time';
            timeSpan.textContent = i === 0 ? 'Now' : timeStr;
            card.appendChild(timeSpan);

            const img = document.createElement('img');
            img.className = 'hourly-icon';
            img.src = iconUrl;
            img.alt = h.condition;
            img.loading = 'lazy';
            img.width = 36;
            img.height = 36;
            card.appendChild(img);

            const tempSpan = document.createElement('span');
            tempSpan.className = 'hourly-temp';
            tempSpan.textContent = `${h.temp}°`;
            card.appendChild(tempSpan);

            if (h.chanceOfRain > 0) {
                const rainSpan = document.createElement('span');
                rainSpan.className = 'hourly-rain';
                const rainIcon = document.createElement('i');
                rainIcon.className = 'fas fa-droplet';
                rainSpan.appendChild(rainIcon);
                rainSpan.appendChild(document.createTextNode(` ${h.chanceOfRain}%`));
                card.appendChild(rainSpan);
            }

            container.appendChild(card);
        });
    },

    /* ============================================================
       Daily Forecast — Vertical List
       ============================================================ */

    /**
     * Render multi-day forecast with temperature range bars.
     * @param {Array} forecastDays - Array of forecastday objects
     */
    renderDaily(forecastDays) {
        const container = document.getElementById('dailyList');
        if (!container) return;

        // Calculate min/max across all days for bar normalization
        const allMin = Math.min(...forecastDays.map((d) => d.day.mintemp_c));
        const allMax = Math.max(...forecastDays.map((d) => d.day.maxtemp_c));
        const range = allMax - allMin || 1; // Prevent division by zero

        container.innerHTML = '';

        forecastDays.forEach((day, i) => {
            const date = new Date(day.date + 'T00:00:00');
            const dayName = i === 0
                ? 'Today'
                : date.toLocaleDateString('en-US', { weekday: 'short' });
            const monthDay = date.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric'
            });
            const iconUrl = day.day.condition.icon.startsWith('//')
                ? `https:${day.day.condition.icon}`
                : day.day.condition.icon;

            const lowPct = ((day.day.mintemp_c - allMin) / range) * 100;
            const highPct = ((day.day.maxtemp_c - allMin) / range) * 100;

            const itemDiv = document.createElement('div');
            itemDiv.className = 'daily-item';
            itemDiv.style.animationDelay = `${i * 0.1}s`;

            const dateDiv = document.createElement('div');
            dateDiv.className = 'daily-date';
            
            const daySpan = document.createElement('span');
            daySpan.className = 'daily-day';
            daySpan.textContent = dayName;
            
            const monthSpan = document.createElement('span');
            monthSpan.className = 'daily-monthday';
            monthSpan.textContent = monthDay;
            
            dateDiv.appendChild(daySpan);
            dateDiv.appendChild(monthSpan);
            itemDiv.appendChild(dateDiv);

            const img = document.createElement('img');
            img.className = 'daily-icon';
            img.src = iconUrl;
            img.alt = day.day.condition.text;
            img.loading = 'lazy';
            img.width = 36;
            img.height = 36;
            itemDiv.appendChild(img);

            const conditionSpan = document.createElement('span');
            conditionSpan.className = 'daily-condition';
            conditionSpan.textContent = day.day.condition.text;
            itemDiv.appendChild(conditionSpan);

            const rainDiv = document.createElement('div');
            rainDiv.className = 'daily-rain';
            const rainIcon = document.createElement('i');
            rainIcon.className = 'fas fa-droplet';
            const rainSpan = document.createElement('span');
            rainSpan.textContent = `${day.day.daily_chance_of_rain}%`;
            rainDiv.appendChild(rainIcon);
            rainDiv.appendChild(rainSpan);
            itemDiv.appendChild(rainDiv);

            const tempsDiv = document.createElement('div');
            tempsDiv.className = 'daily-temps';
            
            const highSpan = document.createElement('span');
            highSpan.className = 'daily-high';
            highSpan.textContent = `${Math.round(day.day.maxtemp_c)}°`;
            
            const barContainer = document.createElement('div');
            barContainer.className = 'temp-bar';
            
            const barFill = document.createElement('div');
            barFill.className = 'temp-bar-fill';
            barFill.style.setProperty('--low', `${lowPct}%`);
            barFill.style.setProperty('--high', `${highPct}%`);
            
            barContainer.appendChild(barFill);
            
            const lowSpan = document.createElement('span');
            lowSpan.className = 'daily-low';
            lowSpan.textContent = `${Math.round(day.day.mintemp_c)}°`;
            
            tempsDiv.appendChild(highSpan);
            tempsDiv.appendChild(barContainer);
            tempsDiv.appendChild(lowSpan);
            
            itemDiv.appendChild(tempsDiv);

            container.appendChild(itemDiv);
        });
    },

    /* ============================================================
       Temperature Trend Chart — Chart.js
       ============================================================ */

    /**
     * Render a gradient-filled line chart of hourly temperatures.
     * @param {Array} forecastDays - Array of forecastday objects
     */
    renderChart(forecastDays) {
        const canvas = document.getElementById('tempChart');
        if (!canvas) return;

        // Destroy previous chart to prevent memory leaks
        if (this.chart) {
            this.chart.destroy();
            this.chart = null;
        }

        // Build data points: every 3 hours across all days
        const labels = [];
        const temps = [];

        for (const day of forecastDays) {
            for (let i = 0; i < day.hour.length; i += 3) {
                const h = day.hour[i];
                const d = new Date(h.time);
                labels.push(
                    d.toLocaleString('en-US', {
                        weekday: 'short',
                        hour: 'numeric',
                        hour12: true
                    })
                );
                temps.push(h.temp_c);
            }
        }

        const ctx = canvas.getContext('2d');
        const isDark = document.body.classList.contains('dark-mode');

        // Gradient fill under the line
        const gradient = ctx.createLinearGradient(0, 0, 0, canvas.parentElement?.clientHeight || 260);
        gradient.addColorStop(0, isDark ? 'rgba(244, 114, 182, 0.30)' : 'rgba(255, 107, 107, 0.30)');
        gradient.addColorStop(1, isDark ? 'rgba(244, 114, 182, 0.00)' : 'rgba(255, 107, 107, 0.00)');

        const lineColor = isDark ? '#f472b6' : '#ff6b6b';
        const textColor = isDark ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.65)';
        const gridColor = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.10)';

        this.chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels,
                datasets: [
                    {
                        label: 'Temperature (°C)',
                        data: temps,
                        borderColor: lineColor,
                        backgroundColor: gradient,
                        fill: true,
                        tension: 0.4,
                        borderWidth: 3,
                        pointRadius: 3,
                        pointBackgroundColor: lineColor,
                        pointBorderColor: 'rgba(255,255,255,0.8)',
                        pointBorderWidth: 2,
                        pointHoverRadius: 7,
                        pointHoverBackgroundColor: lineColor,
                        pointHoverBorderWidth: 3
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    intersect: false,
                    mode: 'index'
                },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: isDark
                            ? 'rgba(26, 26, 46, 0.92)'
                            : 'rgba(255, 255, 255, 0.92)',
                        titleColor: isDark ? '#fff' : '#333',
                        bodyColor: isDark ? '#ccc' : '#666',
                        borderColor: isDark
                            ? 'rgba(255,255,255,0.1)'
                            : 'rgba(0,0,0,0.1)',
                        borderWidth: 1,
                        cornerRadius: 12,
                        padding: 12,
                        displayColors: false,
                        titleFont: { family: 'Inter', weight: '600' },
                        bodyFont: { family: 'Inter' },
                        callbacks: {
                            label: (ctx) => `${ctx.parsed.y.toFixed(1)}°C`
                        }
                    }
                },
                scales: {
                    x: {
                        ticks: {
                            color: textColor,
                            font: { family: 'Inter', size: 11 },
                            maxRotation: 45,
                            maxTicksLimit: 10
                        },
                        grid: { color: gridColor }
                    },
                    y: {
                        ticks: {
                            color: textColor,
                            font: { family: 'Inter', size: 11 },
                            callback: (val) => `${val}°`
                        },
                        grid: { color: gridColor }
                    }
                }
            }
        });

        // Re-render chart when theme changes
        this._themeHandler = this._themeHandler || (() => {
            // Small delay to let CSS variables update
            setTimeout(() => {
                if (this.chart && this._lastForecastDays) {
                    this.renderChart(this._lastForecastDays);
                }
            }, 200);
        });

        // Store forecast data for theme-change re-render
        this._lastForecastDays = forecastDays;

        // Only attach listener once
        if (!this._themeListenerAttached) {
            window.addEventListener('themechange', this._themeHandler);
            this._themeListenerAttached = true;
        }
    }
};
