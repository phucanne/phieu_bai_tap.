// Product Catalog - Complete Interactive Application

// Product Data (14 products across 4 categories)
const products = [
    { id: 1, name: "iPhone 16 Pro", price: 29990000, category: "phone", image: "https://placehold.co/400x300/667eea/white?text=iPhone+16", rating: 4.8, inStock: true, description: "Latest iPhone with A18 Pro chip, 48MP camera, and titanium design." },
    { id: 2, name: "Samsung Galaxy S24", price: 23990000, category: "phone", image: "https://placehold.co/400x300/764ba2/white?text=Galaxy+S24", rating: 4.7, inStock: true, description: "AI-powered smartphone with incredible zoom capabilities." },
    { id: 3, name: "Google Pixel 8", price: 18990000, category: "phone", image: "https://placehold.co/400x300/48bb78/white?text=Pixel+8", rating: 4.6, inStock: false, description: "Pure Android experience with best-in-class camera." },
    { id: 4, name: "MacBook Pro M3", price: 44990000, category: "laptop", image: "https://placehold.co/400x300/f56565/white?text=MacBook+Pro", rating: 4.9, inStock: true, description: "16-inch Liquid Retina XDR display, M3 Pro chip." },
    { id: 5, name: "Dell XPS 15", price: 35990000, category: "laptop", image: "https://placehold.co/400x300/ed8936/white?text=Dell+XPS", rating: 4.5, inStock: true, description: "InfinityEdge display, 13th Gen Intel Core." },
    { id: 6, name: "Lenovo ThinkPad", price: 27990000, category: "laptop", image: "https://placehold.co/400x300/4299e1/white?text=ThinkPad", rating: 4.4, inStock: true, description: "Business laptop with legendary keyboard durability." },
    { id: 7, name: "Sony WH-1000XM5", price: 8990000, category: "audio", image: "https://placehold.co/400x300/9f7aea/white?text=Sony+XM5", rating: 4.9, inStock: true, description: "Industry-leading noise cancellation headphones." },
    { id: 8, name: "AirPods Pro 2", price: 5990000, category: "audio", image: "https://placehold.co/400x300/ed64a6/white?text=AirPods+Pro", rating: 4.8, inStock: true, description: "Adaptive Audio, USB-C charging, enhanced battery." },
    { id: 9, name: "Bose QC45", price: 7490000, category: "audio", image: "https://placehold.co/400x300/38b2ac/white?text=Bose+QC45", rating: 4.6, inStock: false, description: "Legendary noise cancellation, comfortable fit." },
    { id: 10, name: "Apple Watch Ultra", price: 19990000, category: "accessory", image: "https://placehold.co/400x300/f6ad55/white?text=Watch+Ultra", rating: 4.7, inStock: true, description: "49mm titanium case, 100m water resistance." },
    { id: 11, name: "Samsung Watch 6", price: 8990000, category: "accessory", image: "https://placehold.co/400x300/68d391/white?text=Watch+6", rating: 4.5, inStock: true, description: "Sapphire crystal glass, advanced sleep tracking." },
    { id: 12, name: "iPad Pro M2", price: 24990000, category: "accessory", image: "https://placehold.co/400x300/fbbf24/white?text=iPad+Pro", rating: 4.8, inStock: true, description: "12.9-inch Liquid Retina XDR display, M2 chip." },
    { id: 13, name: "OnePlus 12", price: 16990000, category: "phone", image: "https://placehold.co/400x300/34d399/white?text=OnePlus+12", rating: 4.6, inStock: true, description: "Snapdragon 8 Gen 3, 100W fast charging." },
    { id: 14, name: "Xiaomi 14 Pro", price: 15990000, category: "phone", image: "https://placehold.co/400x300/ec4899/white?text=Xiaomi+14", rating: 4.4, inStock: true, description: "Leica camera system, HyperOS." }
];

class ProductCatalog {
    constructor() {
        this.cartCount = 0;
        this.currentCategory = 'all';
        this.currentSearch = '';
        this.currentSort = 'default';
        this.isDarkMode = false;
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.renderProducts();
        this.loadDarkModePreference();
    }
    
    bindEvents() {
        // Search input
        const searchInput = document.querySelector('#searchInput');
        searchInput.addEventListener('input', (e) => {
            this.currentSearch = e.target.value.toLowerCase();
            this.renderProducts();
        });
        
        // Category buttons
        document.querySelectorAll('.category-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const category = e.target.dataset.category;
                this.setActiveCategory(category);
                this.currentCategory = category;
                this.renderProducts();
            });
        });
        
        // Sort select
        const sortSelect = document.querySelector('#sortSelect');
        sortSelect.addEventListener('change', (e) => {
            this.currentSort = e.target.value;
            this.renderProducts();
        });
        
        // Dark mode toggle
        const darkModeBtn = document.querySelector('#darkModeToggle');
        darkModeBtn.addEventListener('click', () => this.toggleDarkMode());
        
        // Modal close
        const modal = document.querySelector('#productModal');
        const closeBtn = document.querySelector('.close-modal');
        closeBtn.addEventListener('click', () => this.closeModal());
        window.addEventListener('click', (e) => {
            if (e.target === modal) this.closeModal();
        });
        
        // Escape key close modal
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.style.display === 'block') {
                this.closeModal();
            }
        });
    }
    
    setActiveCategory(category) {
        document.querySelectorAll('.category-btn').forEach(btn => {
            if (btn.dataset.category === category) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }
    
    getFilteredAndSortedProducts() {
        let filtered = [...products];
        
        // Filter by category
        if (this.currentCategory !== 'all') {
            filtered = filtered.filter(p => p.category === this.currentCategory);
        }
        
        // Filter by search
        if (this.currentSearch) {
            filtered = filtered.filter(p => 
                p.name.toLowerCase().includes(this.currentSearch) ||
                p.category.toLowerCase().includes(this.currentSearch)
            );
        }
        
        // Sort products
        switch (this.currentSort) {
            case 'price-asc':
                filtered.sort((a, b) => a.price - b.price);
                break;
            case 'price-desc':
                filtered.sort((a, b) => b.price - a.price);
                break;
            case 'name-asc':
                filtered.sort((a, b) => a.name.localeCompare(b.name));
                break;
            case 'name-desc':
                filtered.sort((a, b) => b.name.localeCompare(a.name));
                break;
            case 'rating-desc':
                filtered.sort((a, b) => b.rating - a.rating);
                break;
            default:
                // Default: sort by id
                filtered.sort((a, b) => a.id - b.id);
        }
        
        return filtered;
    }
    
    renderProducts() {
        const grid = document.querySelector('#productsGrid');
        const filteredProducts = this.getFilteredAndSortedProducts();
        
        // Clear grid
        grid.innerHTML = '';
        
        if (filteredProducts.length === 0) {
            // Show no results message
            const noResults = document.createElement('div');
            noResults.className = 'no-results';
            noResults.textContent = 'No products found matching your criteria';
            grid.appendChild(noResults);
            return;
        }
        
        // Create product cards using createElement (NOT innerHTML)
        filteredProducts.forEach(product => {
            const card = this.createProductCard(product);
            grid.appendChild(card);
        });
    }
    
    createProductCard(product) {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.setAttribute('data-product-id', product.id);
        
        // Product image
        const img = document.createElement('img');
        img.src = product.image;
        img.alt = product.name;
        img.className = 'product-image';
        img.loading = 'lazy';
        
        // Product info container
        const info = document.createElement('div');
        info.className = 'product-info';
        
        // Product name
        const name = document.createElement('h3');
        name.className = 'product-name';
        name.textContent = product.name;
        
        // Category
        const category = document.createElement('div');
        category.className = 'product-category';
        category.textContent = this.getCategoryIcon(product.category) + ' ' + product.category;
        
        // Rating
        const ratingDiv = document.createElement('div');
        ratingDiv.className = 'product-rating';
        ratingDiv.innerHTML = `
            <div class="stars">${this.getStarRating(product.rating)}</div>
            <span class="rating-value">${product.rating}</span>
        `;
        
        // Price
        const priceDiv = document.createElement('div');
        priceDiv.className = 'product-price';
        priceDiv.innerHTML = `${this.formatPrice(product.price)}₫`;
        
        // Add to cart button
        const addBtn = document.createElement('button');
        addBtn.className = 'add-to-cart';
        addBtn.textContent = product.inStock ? '🛒 Add to Cart' : '❌ Out of Stock';
        if (!product.inStock) {
            addBtn.classList.add('out-of-stock');
            addBtn.disabled = true;
        } else {
            addBtn.addEventListener('click', (e) => {
                e.stopPropagation(); // Prevent card click from opening modal
                this.addToCart(product);
            });
        }
        
        info.appendChild(name);
        info.appendChild(category);
        info.appendChild(ratingDiv);
        info.appendChild(priceDiv);
        info.appendChild(addBtn);
        
        card.appendChild(img);
        card.appendChild(info);
        
        // Open modal on card click
        card.addEventListener('click', () => this.openModal(product));
        
        return card;
    }
    
    getCategoryIcon(category) {
        const icons = {
            phone: '📱',
            laptop: '💻',
            audio: '🎧',
            accessory: '⌚'
        };
        return icons[category] || '📦';
    }
    
    getStarRating(rating) {
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;
        let stars = '';
        
        for (let i = 0; i < fullStars; i++) {
            stars += '★';
        }
        if (hasHalfStar) {
            stars += '½';
        }
        for (let i = stars.length; i < 5; i++) {
            stars += '☆';
        }
        
        return stars;
    }
    
    formatPrice(price) {
        return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }
    
    addToCart(product) {
        this.cartCount++;
        this.updateCartBadge();
        this.showNotification(`Added ${product.name} to cart!`, 'success');
        
        // Animate cart icon
        const cartIcon = document.querySelector('.cart-icon');
        cartIcon.style.transform = 'scale(1.1)';
        setTimeout(() => {
            cartIcon.style.transform = 'scale(1)';
        }, 200);
    }
    
    updateCartBadge() {
        const badge = document.querySelector('#cartBadge');
        badge.textContent = this.cartCount;
        badge.style.animation = 'none';
        badge.offsetHeight; // Trigger reflow
        badge.style.animation = 'bounce 0.5s ease';
    }
    
    openModal(product) {
        const modal = document.querySelector('#productModal');
        const modalBody = document.querySelector('#modalBody');
        
        modalBody.innerHTML = `
            <div class="modal-body">
                <img src="${product.image}" alt="${product.name}" class="modal-product-image">
                <h2 class="modal-product-name">${product.name}</h2>
                <div class="product-category">${this.getCategoryIcon(product.category)} ${product.category}</div>
                <div class="product-rating">
                    <div class="stars">${this.getStarRating(product.rating)}</div>
                    <span class="rating-value">${product.rating} / 5</span>
                </div>
                <div class="modal-product-price">${this.formatPrice(product.price)}₫</div>
                <div class="modal-product-description">
                    <strong>Description:</strong><br>
                    ${product.description}
                </div>
                <div class="modal-product-stock">
                    <strong>Availability:</strong> 
                    <span style="color: ${product.inStock ? '#48bb78' : '#f56565'}">
                        ${product.inStock ? 'In Stock ✓' : 'Out of Stock ✗'}
                    </span>
                </div>
                <button class="add-to-cart" ${!product.inStock ? 'disabled' : ''} 
                    style="margin-top: 20px;" 
                    onclick="window.productCatalog.addToCartFromModal(${product.id})">
                    ${product.inStock ? '🛒 Add to Cart' : '❌ Out of Stock'}
                </button>
            </div>
        `;
        
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }
    
    addToCartFromModal(productId) {
        const product = products.find(p => p.id === productId);
        if (product && product.inStock) {
            this.addToCart(product);
            this.closeModal();
        }
    }
    
    closeModal() {
        const modal = document.querySelector('#productModal');
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
    
    toggleDarkMode() {
        this.isDarkMode = !this.isDarkMode;
        document.body.classList.toggle('dark-mode', this.isDarkMode);
        
        const toggleBtn = document.querySelector('#darkModeToggle');
        toggleBtn.textContent = this.isDarkMode ? '☀️' : '🌙';
        
        localStorage.setItem('darkMode', this.isDarkMode);
        this.showNotification(`${this.isDarkMode ? 'Dark' : 'Light'} mode activated`, 'info');
    }
    
    loadDarkModePreference() {
        const saved = localStorage.getItem('darkMode');
        if (saved === 'true') {
            this.isDarkMode = true;
            document.body.classList.add('dark-mode');
            document.querySelector('#darkModeToggle').textContent = '☀️';
        }
    }
    
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        const colors = {
            success: '#48bb78',
            info: '#4299e1',
            warning: '#ed8936',
            error: '#f56565'
        };
        
        notification.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            padding: 12px 24px;
            background: ${colors[type]};
            color: white;
            border-radius: 10px;
            font-size: 14px;
            font-weight: 600;
            z-index: 1001;
            animation: slideInRight 0.3s ease;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 2000);
    }
}

// Add animation styles dynamically
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Initialize the app
const productCatalog = new ProductCatalog();
window.productCatalog = productCatalog; // For modal access