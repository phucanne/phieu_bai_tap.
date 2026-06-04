/**
 * Infinite Scroll Gallery
 * Sử dụng Lorem Picsum API (ổn định hơn) + IntersectionObserver
 * Tính năng: Lazy loading, Infinite scroll, Lightbox
 */

class InfiniteGallery {
    constructor() {
        // API configuration - Chuyển sang Lorem Picsum
        this.apiUrl = 'https://picsum.photos/v2/list';
        this.currentPage = 1;
        this.limit = 20;
        this.isLoading = false;
        this.hasMore = true;
        this.photos = [];
        this.currentImageIndex = 0;
        
        // Cache DOM elements
        this.galleryGrid = document.getElementById('galleryGrid');
        this.loadingIndicator = document.getElementById('loadingIndicator');
        this.loadTrigger = document.getElementById('loadTrigger');
        this.endMessage = document.getElementById('endMessage');
        this.lightbox = document.getElementById('lightbox');
        this.lightboxImage = document.getElementById('lightboxImage');
        this.lightboxCaption = document.getElementById('lightboxCaption');
        this.closeLightboxBtn = document.getElementById('closeLightbox');
        this.prevImageBtn = document.getElementById('prevImage');
        this.nextImageBtn = document.getElementById('nextImage');
        
        // Initialize
        this.init();
    }

    /**
     * Khởi tạo ứng dụng
     */
    init() {
        this.setupIntersectionObserver();
        this.setupLazyLoadObserver();
        this.bindEvents();
        this.loadPhotos();
    }

    /**
     * Thiết lập IntersectionObserver cho infinite scroll
     */
    setupIntersectionObserver() {
        this.scrollObserver = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting && !this.isLoading && this.hasMore) {
                this.loadPhotos();
            }
        }, {
            threshold: 0.1,
            rootMargin: '100px'
        });
        
        if (this.loadTrigger) {
            this.scrollObserver.observe(this.loadTrigger);
        }
    }

    /**
     * Thiết lập IntersectionObserver cho lazy loading images
     */
    setupLazyLoadObserver() {
        this.lazyObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    const src = img.dataset.src;
                    
                    if (src) {
                        img.src = src;
                        img.classList.add('loaded');
                        this.lazyObserver.unobserve(img);
                    }
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '50px'
        });
    }

    /**
     * Bind events
     */
    bindEvents() {
        // Lightbox events
        if (this.closeLightboxBtn) {
            this.closeLightboxBtn.addEventListener('click', () => this.closeLightbox());
        }
        
        if (this.prevImageBtn) {
            this.prevImageBtn.addEventListener('click', () => this.navigateImage(-1));
        }
        
        if (this.nextImageBtn) {
            this.nextImageBtn.addEventListener('click', () => this.navigateImage(1));
        }
        
        // Close lightbox on click outside
        if (this.lightbox) {
            this.lightbox.addEventListener('click', (e) => {
                if (e.target === this.lightbox) {
                    this.closeLightbox();
                }
            });
        }
        
        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (this.lightbox && !this.lightbox.classList.contains('hidden')) {
                if (e.key === 'Escape') this.closeLightbox();
                if (e.key === 'ArrowLeft') this.navigateImage(-1);
                if (e.key === 'ArrowRight') this.navigateImage(1);
            }
        });
    }

    /**
     * Load photos từ API (Lorem Picsum)
     */
    async loadPhotos() {
        if (this.isLoading) return;
        
        this.isLoading = true;
        this.showLoading();
        
        try {
            // Lorem Picsum API: https://picsum.photos/v2/list?page=1&limit=20
            const url = `${this.apiUrl}?page=${this.currentPage}&limit=${this.limit}`;
            console.log(`Loading page ${this.currentPage}:`, url);
            
            const response = await fetch(url);
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const newPhotos = await response.json();
            
            // Kiểm tra còn dữ liệu không
            if (newPhotos.length === 0) {
                this.hasMore = false;
                this.showEndMessage();
                return;
            }
            
            // Transform data từ Lorem Picsum format sang format chuẩn
            const transformedPhotos = newPhotos.map(photo => ({
                id: photo.id,
                title: `Photo by ${photo.author}`,
                url: this.getOptimizedImageUrl(photo.download_url, 600), // Ảnh lớn cho lightbox
                thumbnailUrl: this.getOptimizedImageUrl(photo.download_url, 300), // Thumbnail cho grid
                author: photo.author,
                width: photo.width,
                height: photo.height
            }));
            
            // Lưu số lượng hiện tại trước khi thêm
            const currentCount = this.photos.length;
            
            // Thêm ảnh mới vào mảng
            this.photos = [...this.photos, ...transformedPhotos];
            
            // Render ảnh mới với index chính xác
            this.renderPhotos(transformedPhotos, currentCount);
            
            // Tăng page
            this.currentPage++;
            
        } catch (error) {
            console.error('Error loading photos:', error);
            
            // Thử fallback sang JSONPlaceholder nếu Lorem Picsum lỗi
            await this.loadPhotosFallback();
        } finally {
            this.isLoading = false;
            this.hideLoading();
        }
    }

    /**
     * Fallback API - Dùng JSONPlaceholder nếu Lorem Picsum lỗi
     */
    async loadPhotosFallback() {
        console.log('Using fallback API: JSONPlaceholder');
        
        try {
            const fallbackUrl = `https://jsonplaceholder.typicode.com/photos?_page=${this.currentPage}&_limit=${this.limit}`;
            const response = await fetch(fallbackUrl);
            
            if (!response.ok) {
                throw new Error(`Fallback API failed: ${response.status}`);
            }
            
            const newPhotos = await response.json();
            
            if (newPhotos.length === 0) {
                this.hasMore = false;
                this.showEndMessage();
                return;
            }
            
            const currentCount = this.photos.length;
            this.photos = [...this.photos, ...newPhotos];
            this.renderPhotos(newPhotos, currentCount);
            this.currentPage++;
            
        } catch (fallbackError) {
            console.error('Fallback API also failed:', fallbackError);
            this.showError('Không thể tải ảnh từ cả hai nguồn. Vui lòng kiểm tra kết nối mạng.');
        }
    }

    /**
     * Tối ưu URL ảnh với kích thước mong muốn
     * @param {string} url - URL gốc
     * @param {number} size - Kích thước mong muốn
     * @returns {string}
     */
    getOptimizedImageUrl(url, size) {
        // Lorem Picsum URL format: https://picsum.photos/id/100/5000/3333
        // Chuyển thành: https://picsum.photos/id/100/{size}/{size}
        const match = url.match(/\/id\/(\d+)\/\d+\/\d+/);
        if (match) {
            const id = match[1];
            return `https://picsum.photos/id/${id}/${size}/${size}`;
        }
        return url;
    }

    /**
     * Render danh sách ảnh
     */
    renderPhotos(photos, startIndex = 0) {
        photos.forEach((photo, idx) => {
            const item = this.createGalleryItem(photo, startIndex + idx);
            this.galleryGrid.appendChild(item);
        });
    }

    /**
     * Tạo element cho mỗi ảnh
     */
    createGalleryItem(photo, index) {
        const item = document.createElement('div');
        item.className = 'gallery-item';
        item.setAttribute('data-id', photo.id);
        item.setAttribute('data-index', index);
        
        // Image element with lazy loading
        const img = document.createElement('img');
        img.className = 'gallery-image';
        img.dataset.src = photo.thumbnailUrl || photo.url;
        img.alt = photo.title || `Photo ${photo.id}`;
        
        // Error handling cho ảnh bị lỗi
        img.onerror = () => {
            img.src = 'https://via.placeholder.com/300/cccccc/ffffff?text=Image+Not+Found';
            img.classList.add('loaded');
        };
        
        // Image info overlay
        const info = document.createElement('div');
        info.className = 'image-info';
        
        const displayTitle = photo.title || (photo.author ? `📷 ${photo.author}` : `Photo ${photo.id}`);
        
        info.innerHTML = `
            <div class="image-title">${this.truncateText(displayTitle, 40)}</div>
            <div class="image-id">ID: ${photo.id}</div>
        `;
        
        item.appendChild(img);
        item.appendChild(info);
        
        // Click to open lightbox
        item.addEventListener('click', (e) => {
            e.stopPropagation();
            this.openLightbox(photo);
        });
        
        // Observe for lazy loading
        this.lazyObserver.observe(img);
        
        return item;
    }

    /**
     * Mở lightbox
     */
    openLightbox(photo) {
        // Tìm index của ảnh trong mảng photos
        const photoIndex = this.photos.findIndex(p => p.id === photo.id);
        if (photoIndex !== -1) {
            this.currentImageIndex = photoIndex;
        }
        
        if (this.lightboxImage) {
            // Dùng ảnh chất lượng cao hơn cho lightbox
            const highResUrl = photo.url || (photo.download_url || photo.thumbnailUrl);
            this.lightboxImage.src = highResUrl;
            this.lightboxImage.alt = photo.title || `Photo ${photo.id}`;
        }
        
        if (this.lightboxCaption) {
            const caption = photo.title || (photo.author ? `Author: ${photo.author}` : `Photo ID: ${photo.id}`);
            this.lightboxCaption.textContent = caption;
        }
        
        if (this.lightbox) {
            this.lightbox.classList.remove('hidden');
        }
        
        // Prevent body scroll
        document.body.style.overflow = 'hidden';
    }

    /**
     * Đóng lightbox
     */
    closeLightbox() {
        if (this.lightbox) {
            this.lightbox.classList.add('hidden');
        }
        
        if (this.lightboxImage) {
            this.lightboxImage.src = '';
        }
        
        document.body.style.overflow = '';
    }

    /**
     * Điều hướng ảnh trong lightbox
     */
    navigateImage(direction) {
        const newIndex = this.currentImageIndex + direction;
        
        if (newIndex >= 0 && newIndex < this.photos.length) {
            this.currentImageIndex = newIndex;
            const photo = this.photos[this.currentImageIndex];
            
            // Animation effect
            if (this.lightboxImage) {
                this.lightboxImage.style.opacity = '0';
                setTimeout(() => {
                    const highResUrl = photo.url || (photo.download_url || photo.thumbnailUrl);
                    this.lightboxImage.src = highResUrl;
                    this.lightboxImage.alt = photo.title || `Photo ${photo.id}`;
                    
                    if (this.lightboxCaption) {
                        const caption = photo.title || (photo.author ? `Author: ${photo.author}` : `Photo ID: ${photo.id}`);
                        this.lightboxCaption.textContent = caption;
                    }
                    
                    this.lightboxImage.style.opacity = '1';
                }, 200);
            }
        }
    }

    /**
     * Hiển thị loading indicator
     */
    showLoading() {
        if (this.loadingIndicator) {
            this.loadingIndicator.classList.remove('hidden');
        }
    }

    /**
     * Ẩn loading indicator
     */
    hideLoading() {
        if (this.loadingIndicator) {
            this.loadingIndicator.classList.add('hidden');
        }
    }

    /**
     * Hiển thị thông báo hết ảnh
     */
    showEndMessage() {
        if (this.endMessage) {
            this.endMessage.classList.remove('hidden');
        }
        
        if (this.loadTrigger) {
            this.loadTrigger.style.display = 'none';
        }
        
        // Unobserve the load trigger
        if (this.scrollObserver && this.loadTrigger) {
            this.scrollObserver.unobserve(this.loadTrigger);
        }
    }

    /**
     * Hiển thị lỗi
     */
    showError(message) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.innerHTML = `
            <div style="background: #ff9800; color: white; padding: 20px; border-radius: 10px; margin: 20px; text-align: center;">
                <div style="font-size: 48px; margin-bottom: 10px;">⚠️</div>
                <p style="margin-bottom: 15px;">${message}</p>
                <button onclick="location.reload()" style="padding: 8px 16px; background: white; color: #ff9800; border: none; border-radius: 5px; cursor: pointer; font-weight: bold;">
                    Tải lại trang
                </button>
            </div>
        `;
        
        if (this.galleryGrid) {
            this.galleryGrid.appendChild(errorDiv);
        }
        
        // Ẩn loading indicator
        this.hideLoading();
        this.showEndMessage();
    }

    /**
     * Cắt ngắn text
     */
    truncateText(text, maxLength) {
        if (!text) return 'Untitled';
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength) + '...';
    }
}

// Khởi tạo ứng dụng khi DOM loaded
document.addEventListener('DOMContentLoaded', () => {
    const gallery = new InfiniteGallery();
});

// Export cho debugging
if (typeof module !== 'undefined' && module.exports) {
    module.exports = InfiniteGallery;
}