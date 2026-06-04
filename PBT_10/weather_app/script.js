/**
 * Weather App - Ứng dụng thời tiết
 * Sử dụng API wttr.in (miễn phí, không cần API key)
 * Chức năng: Tra cứu thời tiết, lưu lịch sử 5 thành phố gần nhất
 */

class WeatherApp {
    constructor() {
        // API endpoint - sử dụng wttr.in
        this.apiUrl = 'https://wttr.in';
        
        // Lưu trữ lịch sử
        this.searchHistory = [];
        
        // Cache DOM elements
        this.cityInput = document.getElementById('cityInput');
        this.searchBtn = document.getElementById('searchBtn');
        this.loadingState = document.getElementById('loadingState');
        this.errorState = document.getElementById('errorState');
        this.successState = document.getElementById('successState');
        this.errorText = document.getElementById('errorText');
        this.historyList = document.getElementById('historyList');
        this.clearHistoryBtn = document.getElementById('clearHistoryBtn');
        
        // Khởi tạo
        this.loadHistory();
        this.bindEvents();
        this.renderHistory();
    }

    /**
     * Bind các sự kiện
     */
    bindEvents() {
        this.searchBtn.addEventListener('click', () => this.handleSearch());
        this.cityInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.handleSearch();
        });
        this.clearHistoryBtn.addEventListener('click', () => this.clearHistory());
    }

    /**
     * Xử lý tìm kiếm
     */
    handleSearch() {
        const city = this.cityInput.value.trim();
        
        if (!city) {
            this.showError('Vui lòng nhập tên thành phố');
            return;
        }
        
        this.getWeather(city);
    }

    /**
     * Gọi API lấy thông tin thời tiết
     */
    async getWeather(city) {
        // Hiển thị loading state
        this.showLoading();
        
        try {
            // Gọi API wttr.in với format JSON
            const response = await fetch(`${this.apiUrl}/${encodeURIComponent(city)}?format=j1&lang=en`);
            
            // Kiểm tra response
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const data = await response.json();
            
            // Kiểm tra dữ liệu có hợp lệ không
            if (!data.current_condition || !data.current_condition[0]) {
                throw new Error('Không tìm thấy thông tin thời tiết cho thành phố này');
            }
            
            // Hiển thị thông tin thời tiết
            this.displayWeather(data, city);
            
            // Lưu vào lịch sử
            this.saveToHistory(city);
            
            // Hiển thị success state
            this.showSuccess();
            
        } catch (error) {
            console.error('Error fetching weather:', error);
            
            // Xử lý các loại lỗi khác nhau
            let errorMessage = '';
            
            if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
                errorMessage = '⚠️ Mất kết nối mạng. Vui lòng kiểm tra kết nối Internet và thử lại.';
            } else if (error.message.includes('404')) {
                errorMessage = '❌ Không tìm thấy thành phố. Vui lòng kiểm tra lại tên thành phố.';
            } else if (error.message.includes('429')) {
                errorMessage = '⏰ Quá nhiều yêu cầu. Vui lòng thử lại sau vài giây.';
            } else {
                errorMessage = `❌ ${error.message}`;
            }
            
            this.showError(errorMessage);
        }
    }

    /**
     * Hiển thị thông tin thời tiết
     */
    displayWeather(data, searchCity) {
        // Lấy dữ liệu từ API response
        const current = data.current_condition[0];
        const location = data.nearest_area[0];
        
        // Tên thành phố và quốc gia
        const cityName = location.areaName[0].value;
        const country = location.country[0].value;
        
        // Cập nhật DOM
        document.getElementById('cityName').textContent = `${cityName}, ${country}`;
        
        // Nhiệt độ
        const temp = current.temp_C;
        document.getElementById('temperature').textContent = `${temp}°C`;
        
        // Mô tả thời tiết
        const weatherDesc = current.weatherDesc[0].value;
        document.getElementById('description').textContent = weatherDesc;
        
        // Độ ẩm
        const humidity = current.humidity;
        document.getElementById('humidity').textContent = `${humidity}%`;
        
        // Tốc độ gió
        const windSpeed = current.windspeedKmph;
        document.getElementById('windSpeed').textContent = `${windSpeed} km/h`;
        
        // Cảm giác như
        const feelsLike = current.FeelsLikeC;
        document.getElementById('feelsLike').textContent = `${feelsLike}°C`;
        
        // Tầm nhìn
        const visibility = current.visibility;
        document.getElementById('visibility').textContent = visibility === '-' ? 'N/A' : `${visibility} km`;
        
        // Weather icon
        const iconUrl = current.weatherIconUrl[0].value;
        const weatherIcon = document.getElementById('weatherIcon');
        weatherIcon.src = `https:${iconUrl}`;
        weatherIcon.alt = weatherDesc;
    }

    /**
     * Lưu lịch sử tìm kiếm vào LocalStorage
     */
    saveToHistory(city) {
        // Chuẩn hóa tên thành phố (viết hoa chữ cái đầu)
        const formattedCity = city.toLowerCase().trim();
        
        // Xóa nếu đã tồn tại
        this.searchHistory = this.searchHistory.filter(c => c.toLowerCase() !== formattedCity);
        
        // Thêm vào đầu mảng
        this.searchHistory.unshift(formattedCity);
        
        // Giữ lại tối đa 5 thành phố
        if (this.searchHistory.length > 5) {
            this.searchHistory = this.searchHistory.slice(0, 5);
        }
        
        // Lưu vào localStorage
        localStorage.setItem('weatherHistory', JSON.stringify(this.searchHistory));
        
        // Render lại lịch sử
        this.renderHistory();
    }

    /**
     * Tải lịch sử từ LocalStorage
     */
    loadHistory() {
        const saved = localStorage.getItem('weatherHistory');
        if (saved) {
            try {
                this.searchHistory = JSON.parse(saved);
            } catch (e) {
                console.error('Error loading history:', e);
                this.searchHistory = [];
            }
        } else {
            this.searchHistory = [];
        }
    }

    /**
     * Hiển thị lịch sử tìm kiếm
     */
    renderHistory() {
        if (!this.historyList) return;
        
        if (this.searchHistory.length === 0) {
            this.historyList.innerHTML = '<p class="empty-history">Chưa có lịch sử tìm kiếm</p>';
            return;
        }
        
        const historyHTML = this.searchHistory.map(city => `
            <div class="history-item" data-city="${city}">
                🔍 ${city}
            </div>
        `).join('');
        
        this.historyList.innerHTML = historyHTML;
        
        // Gán sự kiện click cho từng item
        document.querySelectorAll('.history-item').forEach(item => {
            item.addEventListener('click', () => {
                const city = item.getAttribute('data-city');
                this.cityInput.value = city;
                this.getWeather(city);
            });
        });
    }

    /**
     * Xóa toàn bộ lịch sử
     */
    clearHistory() {
        if (confirm('Bạn có chắc muốn xóa toàn bộ lịch sử tìm kiếm?')) {
            this.searchHistory = [];
            localStorage.removeItem('weatherHistory');
            this.renderHistory();
            this.showTemporaryMessage('Đã xóa lịch sử tìm kiếm', 'success');
        }
    }

    /**
     * Hiển thị loading state
     */
    showLoading() {
        this.loadingState.classList.remove('hidden');
        this.errorState.classList.add('hidden');
        this.successState.classList.add('hidden');
    }

    /**
     * Hiển thị success state
     */
    showSuccess() {
        this.loadingState.classList.add('hidden');
        this.errorState.classList.add('hidden');
        this.successState.classList.remove('hidden');
    }

    /**
     * Hiển thị error state
     */
    showError(message) {
        this.loadingState.classList.add('hidden');
        this.successState.classList.add('hidden');
        this.errorState.classList.remove('hidden');
        this.errorText.textContent = message;
    }

    /**
     * Hiển thị thông báo tạm thời
     */
    showTemporaryMessage(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast-message toast-${type}`;
        toast.textContent = message;
        toast.style.cssText = `
            position: fixed;
            bottom: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: ${type === 'success' ? '#4caf50' : '#2196f3'};
            color: white;
            padding: 10px 20px;
            border-radius: 8px;
            z-index: 1000;
            animation: slideUp 0.3s ease;
        `;
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.remove();
        }, 3000);
    }
}

// Khởi tạo ứng dụng
const weatherApp = new WeatherApp();

// Export để sử dụng trong HTML (cho retry button)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = weatherApp;
}