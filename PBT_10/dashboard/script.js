/**
 * Multi-API Dashboard
 * Tổng hợp dữ liệu từ 3 API khác nhau sử dụng Promise.allSettled()
 * APIs: JSONPlaceholder (Users), Open-Meteo (Weather), Random User
 */

class MultiAPIDashboard {
    constructor() {
        // Định nghĩa các API
        this.apis = [
            {
                id: 0,
                name: '👥 JSONPlaceholder Users',
                description: 'Danh sách người dùng mẫu',
                url: 'https://jsonplaceholder.typicode.com/users',
                render: (data, widgetId) => this.renderUsersWidget(data, widgetId)
            },
            {
                id: 1,
                name: '🌤️ Open-Meteo Weather',
                description: 'Thời tiết tại Hà Nội',
                url: 'https://api.open-meteo.com/v1/forecast?latitude=21.0285&longitude=105.8542&current_weather=true',
                render: (data, widgetId) => this.renderWeatherWidget(data, widgetId)
            },
            {
                id: 2,
                name: '👤 Random User Generator',
                description: 'Người dùng ngẫu nhiên',
                url: 'https://randomuser.me/api/?results=5&nat=vn,us,gb',
                render: (data, widgetId) => this.renderRandomUsersWidget(data, widgetId)
            }
        ];
        
        // Cache DOM elements
        this.dashboardGrid = document.getElementById('dashboardGrid');
        this.globalLoading = document.getElementById('globalLoading');
        this.loadTimeDisplay = document.getElementById('loadTime');
        this.refreshBtn = document.getElementById('refreshBtn');
        this.loadingProgress = document.getElementById('loadingProgress');
        
        // State
        this.isLoading = false;
        
        // Initialize
        this.init();
    }
    
    /**
     * Khởi tạo dashboard
     */
    init() {
        if (!this.dashboardGrid) {
            console.error('Dashboard grid element not found!');
            return;
        }
        this.bindEvents();
        this.createWidgets();
        this.loadDashboard();
    }
    
    /**
     * Bind events
     */
    bindEvents() {
        if (this.refreshBtn) {
            // Remove existing listener to avoid duplicates
            this.refreshBtn.removeEventListener('click', this.refreshAll.bind(this));
            this.refreshBtn.addEventListener('click', () => this.refreshAll());
        }
    }
    
    /**
     * Tạo các widget container
     */
    createWidgets() {
        if (!this.dashboardGrid) return;
        
        this.dashboardGrid.innerHTML = '';
        
        this.apis.forEach((api, index) => {
            const widget = document.createElement('div');
            widget.className = 'widget';
            widget.id = `widget-${index}`;
            widget.setAttribute('data-widget-id', index);
            widget.innerHTML = `
                <div class="widget-header">
                    <h2>${api.name}</h2>
                    <div class="widget-status loading" id="status-${index}">
                        ⏳ Đang tải...
                    </div>
                </div>
                <div class="widget-content" id="content-${index}">
                    <div class="widget-loading">
                        <div class="spinner-small"></div>
                        <p>Đang tải dữ liệu...</p>
                    </div>
                </div>
            `;
            this.dashboardGrid.appendChild(widget);
        });
    }
    
    /**
     * Tải toàn bộ dashboard
     */
    async loadDashboard() {
        if (this.isLoading) {
            console.log('Dashboard is already loading...');
            return;
        }
        
        this.isLoading = true;
        const startTime = Date.now();
        
        // Hiển thị global loading
        this.showGlobalLoading();
        
        // Cập nhật progress
        this.updateLoadingProgress('Đang kết nối đến các API...');
        
        // Tạo mảng promises với timeout để tránh treo vô hạn
        const fetchWithTimeout = (url, timeout = 10000) => {
            return Promise.race([
                fetch(url),
                new Promise((_, reject) => 
                    setTimeout(() => reject(new Error('Request timeout')), timeout)
                )
            ]);
        };
        
        const promises = this.apis.map(async (api, index) => {
            this.updateLoadingProgress(`Đang gọi API: ${api.name}...`);
            try {
                const response = await fetchWithTimeout(api.url);
                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
                }
                const data = await response.json();
                return { data, index };
            } catch (error) {
                console.error(`Error fetching ${api.name}:`, error);
                throw error;
            }
        });
        
        // Sử dụng Promise.allSettled để xử lý tất cả promises
        const results = await Promise.allSettled(promises);
        
        // Xử lý kết quả
        results.forEach((result, idx) => {
            const widgetId = idx;
            const api = this.apis[widgetId];
            
            if (result.status === 'fulfilled' && result.value) {
                // Thành công - render dữ liệu
                this.updateWidgetStatus(widgetId, 'success', '✓ Thành công');
                try {
                    api.render(result.value.data, widgetId);
                } catch (renderError) {
                    console.error(`Render error for ${api.name}:`, renderError);
                    this.renderWidgetError(widgetId, 'Lỗi hiển thị dữ liệu', api.name);
                }
            } else {
                // Thất bại - hiển thị lỗi
                const errorMessage = result.reason?.message || 'Không thể tải dữ liệu';
                this.updateWidgetStatus(widgetId, 'error', '✗ Lỗi');
                this.renderWidgetError(widgetId, errorMessage, api.name);
            }
        });
        
        // Tính thời gian load
        const endTime = Date.now();
        const loadTimeMs = endTime - startTime;
        this.updateLoadTime(loadTimeMs);
        
        // Ẩn global loading
        setTimeout(() => {
            this.hideGlobalLoading();
        }, 500);
        
        this.isLoading = false;
        console.log(`Dashboard loaded in ${loadTimeMs}ms`);
    }
    
    /**
     * Refresh tất cả widgets
     */
    async refreshAll() {
        if (this.isLoading) {
            console.log('Please wait, dashboard is already loading...');
            return;
        }
        
        console.log('Refreshing all widgets...');
        
        // Reset tất cả widgets về loading state
        this.apis.forEach((_, index) => {
            this.updateWidgetStatus(index, 'loading', '⏳ Đang tải...');
            const contentDiv = document.getElementById(`content-${index}`);
            if (contentDiv) {
                contentDiv.innerHTML = `
                    <div class="widget-loading">
                        <div class="spinner-small"></div>
                        <p>Đang tải lại dữ liệu...</p>
                    </div>
                `;
            }
        });
        
        // Reload dashboard
        await this.loadDashboard();
    }
    
    /**
     * Hiển thị global loading
     */
    showGlobalLoading() {
        if (this.globalLoading) {
            this.globalLoading.classList.remove('hidden');
        }
    }
    
    /**
     * Ẩn global loading
     */
    hideGlobalLoading() {
        if (this.globalLoading) {
            this.globalLoading.classList.add('hidden');
        }
    }
    
    /**
     * Cập nhật progress text
     */
    updateLoadingProgress(message) {
        if (this.loadingProgress) {
            this.loadingProgress.textContent = message;
        }
    }
    
    /**
     * Cập nhật thời gian load
     */
    updateLoadTime(ms) {
        if (this.loadTimeDisplay) {
            this.loadTimeDisplay.innerHTML = `⏱️ Data loaded in ${ms}ms`;
            // Thêm animation
            this.loadTimeDisplay.style.animation = 'none';
            setTimeout(() => {
                this.loadTimeDisplay.style.animation = 'fadeIn 0.5s';
            }, 10);
        }
    }
    
    /**
     * Cập nhật trạng thái widget
     */
    updateWidgetStatus(widgetId, status, text) {
        const statusDiv = document.getElementById(`status-${widgetId}`);
        if (statusDiv) {
            statusDiv.className = `widget-status ${status}`;
            statusDiv.textContent = text;
        }
    }
    
    /**
     * Render lỗi cho widget
     */
    renderWidgetError(widgetId, errorMessage, apiName) {
        const contentDiv = document.getElementById(`content-${widgetId}`);
        if (contentDiv) {
            contentDiv.innerHTML = `
                <div class="widget-error">
                    <div class="error-icon">⚠️</div>
                    <p><strong>${this.escapeHtml(apiName)}</strong></p>
                    <p>${this.escapeHtml(errorMessage)}</p>
                    <button class="retry-widget-btn" data-widget-id="${widgetId}">
                        🔄 Thử lại
                    </button>
                </div>
            `;
            
            // Add event listener for retry button
            const retryBtn = contentDiv.querySelector('.retry-widget-btn');
            if (retryBtn) {
                retryBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.retryWidget(widgetId);
                });
            }
        }
    }
    
    /**
     * Thử lại một widget cụ thể
     */
    async retryWidget(widgetId) {
        const api = this.apis[widgetId];
        if (!api) {
            console.error(`Widget ${widgetId} not found`);
            return;
        }
        
        console.log(`Retrying widget: ${api.name}`);
        
        // Cập nhật loading state
        this.updateWidgetStatus(widgetId, 'loading', '⏳ Đang tải lại...');
        const contentDiv = document.getElementById(`content-${widgetId}`);
        if (contentDiv) {
            contentDiv.innerHTML = `
                <div class="widget-loading">
                    <div class="spinner-small"></div>
                    <p>Đang thử lại...</p>
                </div>
            `;
        }
        
        try {
            const response = await fetch(api.url);
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            const data = await response.json();
            this.updateWidgetStatus(widgetId, 'success', '✓ Thành công');
            api.render(data, widgetId);
        } catch (error) {
            console.error(`Retry failed for ${api.name}:`, error);
            this.updateWidgetStatus(widgetId, 'error', '✗ Lỗi');
            this.renderWidgetError(widgetId, error.message, api.name);
        }
    }
    
    /**
     * Render Users Widget
     */
    renderUsersWidget(data, widgetId) {
        const contentDiv = document.getElementById(`content-${widgetId}`);
        if (!contentDiv) {
            console.error(`Content div for widget ${widgetId} not found`);
            return;
        }
        
        if (!data || !Array.isArray(data)) {
            this.renderWidgetError(widgetId, 'Dữ liệu không hợp lệ', 'Users');
            return;
        }
        
        const users = data.slice(0, 6); // Lấy 6 user đầu
        
        contentDiv.innerHTML = `
            <div class="user-list">
                ${users.map(user => `
                    <div class="user-item">
                        <div class="user-name">${this.escapeHtml(user.name)}</div>
                        <div class="user-email">📧 ${this.escapeHtml(user.email)}</div>
                        <div class="user-company">🏢 ${this.escapeHtml(user.company?.name || 'N/A')}</div>
                    </div>
                `).join('')}
            </div>
            ${data.length > 6 ? `<p style="text-align: center; margin-top: 10px; font-size: 12px; color: #6c757d;">và ${data.length - 6} người dùng khác...</p>` : ''}
        `;
    }
    
    /**
     * Render Weather Widget
     */
    renderWeatherWidget(data, widgetId) {
        const contentDiv = document.getElementById(`content-${widgetId}`);
        if (!contentDiv) {
            console.error(`Content div for widget ${widgetId} not found`);
            return;
        }
        
        if (!data || !data.current_weather) {
            this.renderWidgetError(widgetId, 'Không thể lấy dữ liệu thời tiết', 'Weather');
            return;
        }
        
        const current = data.current_weather;
        const temperature = current.temperature;
        const windspeed = current.windspeed;
        const winddirection = current.winddirection;
        
        // Lấy thêm dữ liệu từ hourly nếu có
        let humidity = 'N/A';
        if (data.hourly && data.hourly.relative_humidity_2m && data.hourly.relative_humidity_2m[0]) {
            humidity = `${data.hourly.relative_humidity_2m[0]}%`;
        }
        
        // Xác định icon và mô tả thời tiết dựa trên nhiệt độ
        let weatherIcon = '☀️';
        let weatherDesc = 'Nắng';
        
        if (temperature < 10) {
            weatherIcon = '❄️';
            weatherDesc = 'Rất lạnh';
        } else if (temperature < 20) {
            weatherIcon = '🍂';
            weatherDesc = 'Mát mẻ';
        } else if (temperature < 30) {
            weatherIcon = '🌤️';
            weatherDesc = 'Ấm áp';
        } else {
            weatherIcon = '🔥';
            weatherDesc = 'Nóng';
        }
        
        contentDiv.innerHTML = `
            <div class="weather-info">
                <div class="weather-icon" style="font-size: 64px;">${weatherIcon}</div>
                <div class="weather-temp">${temperature}°C</div>
                <div class="weather-desc">${weatherDesc}</div>
                <div class="weather-details">
                    <div class="weather-detail">
                        <div class="weather-detail-label">💨 Tốc độ gió</div>
                        <div class="weather-detail-value">${windspeed} km/h</div>
                    </div>
                    <div class="weather-detail">
                        <div class="weather-detail-label">🧭 Hướng gió</div>
                        <div class="weather-detail-value">${winddirection}°</div>
                    </div>
                    <div class="weather-detail">
                        <div class="weather-detail-label">💧 Độ ẩm</div>
                        <div class="weather-detail-value">${humidity}</div>
                    </div>
                    <div class="weather-detail">
                        <div class="weather-detail-label">📍 Vị trí</div>
                        <div class="weather-detail-value">Hà Nội, Việt Nam</div>
                    </div>
                </div>
            </div>
        `;
    }
    
    /**
     * Render Random Users Widget
     */
    renderRandomUsersWidget(data, widgetId) {
        const contentDiv = document.getElementById(`content-${widgetId}`);
        if (!contentDiv) {
            console.error(`Content div for widget ${widgetId} not found`);
            return;
        }
        
        const users = data?.results || [];
        
        if (users.length === 0) {
            contentDiv.innerHTML = '<p style="text-align: center; color: #6c757d;">Không có dữ liệu</p>';
            return;
        }
        
        contentDiv.innerHTML = `
            <div class="random-users-list">
                ${users.map(user => `
                    <div class="random-user-item">
                        <img class="user-avatar" src="${user.picture.thumbnail}" alt="${user.name.first}">
                        <div class="user-info">
                            <h4>${this.escapeHtml(user.name.first)} ${this.escapeHtml(user.name.last)}</h4>
                            <p>📧 ${this.escapeHtml(user.email)}</p>
                            <p>📍 ${this.escapeHtml(user.location.city)}, ${this.escapeHtml(user.location.country)}</p>
                            <p>📞 ${user.phone}</p>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }
    
    /**
     * Escape HTML để tránh XSS
     */
    escapeHtml(str) {
        if (!str) return '';
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
}

// Khởi tạo dashboard khi DOM đã sẵn sàng
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing dashboard...');
    window.dashboard = new MultiAPIDashboard();
});

// Export cho debugging
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MultiAPIDashboard;
}