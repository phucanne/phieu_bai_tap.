// Keyboard Shortcuts & Accessibility App

class KeyboardApp {
    constructor() {
        // Gallery data (20 images)
        this.images = [
            { id: 1, url: "https://picsum.photos/id/1015/800/600", thumbnail: "https://picsum.photos/id/1015/100/100", caption: "Mountain Landscape" },
            { id: 2, url: "https://picsum.photos/id/104/800/600", thumbnail: "https://picsum.photos/id/104/100/100", caption: "Beautiful Waterfall" },
            { id: 3, url: "https://picsum.photos/id/106/800/600", thumbnail: "https://picsum.photos/id/106/100/100", caption: "Flower Garden" },
            { id: 4, url: "https://picsum.photos/id/15/800/600", thumbnail: "https://picsum.photos/id/15/100/100", caption: "Forest Path" },
            { id: 5, url: "https://picsum.photos/id/20/800/600", thumbnail: "https://picsum.photos/id/20/100/100", caption: "Coffee and Work" },
            { id: 6, url: "https://picsum.photos/id/26/800/600", thumbnail: "https://picsum.photos/id/26/100/100", caption: "Venice Canal" },
            { id: 7, url: "https://picsum.photos/id/30/800/600", thumbnail: "https://picsum.photos/id/30/100/100", caption: "Red Coffee" },
            { id: 8, url: "https://picsum.photos/id/36/800/600", thumbnail: "https://picsum.photos/id/36/100/100", caption: "Ferris Wheel" },
            { id: 9, url: "https://picsum.photos/id/42/800/600", thumbnail: "https://picsum.photos/id/42/100/100", caption: "Piano Keys" },
            { id: 10, url: "https://picsum.photos/id/48/800/600", thumbnail: "https://picsum.photos/id/48/100/100", caption: "Beach Sunset" },
            { id: 11, url: "https://picsum.photos/id/59/800/600", thumbnail: "https://picsum.photos/id/59/100/100", caption: "Mountain Lake" },
            { id: 12, url: "https://picsum.photos/id/66/800/600", thumbnail: "https://picsum.photos/id/66/100/100", caption: "Cherry Blossom" },
            { id: 13, url: "https://picsum.photos/id/73/800/600", thumbnail: "https://picsum.photos/id/73/100/100", caption: "City Lights" },
            { id: 14, url: "https://picsum.photos/id/80/800/600", thumbnail: "https://picsum.photos/id/80/100/100", caption: "Autumn Leaves" },
            { id: 15, url: "https://picsum.photos/id/91/800/600", thumbnail: "https://picsum.photos/id/91/100/100", caption: "Night Stars" },
            { id: 16, url: "https://picsum.photos/id/96/800/600", thumbnail: "https://picsum.photos/id/96/100/100", caption: "Mountain Peak" },
            { id: 17, url: "https://picsum.photos/id/100/800/600", thumbnail: "https://picsum.photos/id/100/100/100", caption: "River Forest" },
            { id: 18, url: "https://picsum.photos/id/116/800/600", thumbnail: "https://picsum.photos/id/116/100/100", caption: "Tropical Beach" },
            { id: 19, url: "https://picsum.photos/id/119/800/600", thumbnail: "https://picsum.photos/id/119/100/100", caption: "Mountain View" },
            { id: 20, url: "https://picsum.photos/id/120/800/600", thumbnail: "https://picsum.photos/id/120/100/100", caption: "Fruit Market" }
        ];
        
        this.currentIndex = 0;
        this.slideshowInterval = null;
        this.isPlaying = false;
        this.commandPaletteOpen = false;
        this.modalOpen = false;
        this.selectedCommandIndex = 0;
        
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.renderThumbnails();
        this.updateGallery();
        this.setupFocusManagement();
        this.showToast('App ready! Use keyboard shortcuts to navigate', 'info');
    }
    
    bindEvents() {
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            // Don't handle if typing in command palette
            if (this.commandPaletteOpen && e.target.id !== 'commandInput') {
                this.handleKeyboardShortcuts(e);
            } else if (!this.commandPaletteOpen && !this.modalOpen) {
                this.handleKeyboardShortcuts(e);
            }
            
            // Ctrl+K to open command palette
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                this.toggleCommandPalette();
            }
            
            // Escape to close modals
            if (e.key === 'Escape') {
                if (this.modalOpen) {
                    this.closeModal();
                } else if (this.commandPaletteOpen) {
                    this.closeCommandPalette();
                }
            }
        });
        
        // Gallery controls
        document.querySelector('#prevBtn').addEventListener('click', () => this.previousImage());
        document.querySelector('#nextBtn').addEventListener('click', () => this.nextImage());
        document.querySelector('#playPauseBtn').addEventListener('click', () => this.toggleSlideshow());
        
        // Command palette
        const commandInput = document.querySelector('#commandInput');
        commandInput.addEventListener('input', (e) => this.filterCommands(e.target.value));
        commandInput.addEventListener('keydown', (e) => this.handleCommandNavigation(e));
        
        // Modal controls
        document.querySelector('#modalClose').addEventListener('click', () => this.closeModal());
        document.querySelector('#modalPrev').addEventListener('click', () => {
            this.previousImage();
            this.updateModalImage();
        });
        document.querySelector('#modalNext').addEventListener('click', () => {
            this.nextImage();
            this.updateModalImage();
        });
        
        // Close command palette on overlay click
        document.querySelector('.command-overlay').addEventListener('click', () => this.closeCommandPalette());
        
        // Close modal on overlay click
        document.querySelector('.modal-overlay').addEventListener('click', () => this.closeModal());
    }
    
    handleKeyboardShortcuts(e) {
        const key = e.key;
        
        // Arrow keys for navigation
        if (key === 'ArrowLeft') {
            e.preventDefault();
            this.previousImage();
            this.showToast('Previous image', 'info');
        } else if (key === 'ArrowRight') {
            e.preventDefault();
            this.nextImage();
            this.showToast('Next image', 'info');
        }
        
        // Number keys 1-9 to jump to images
        else if (/^[1-9]$/.test(key)) {
            e.preventDefault();
            const index = parseInt(key) - 1;
            if (index < this.images.length) {
                this.currentIndex = index;
                this.updateGallery();
                this.showToast(`Jumped to image ${index + 1}`, 'success');
            }
        }
        
        // Space to play/pause slideshow
        else if (key === ' ' || key === 'Space') {
            e.preventDefault();
            this.toggleSlideshow();
        }
        
        // Enter to open modal
        else if (key === 'Enter' && !this.modalOpen) {
            e.preventDefault();
            this.openModal();
        }
    }
    
    previousImage() {
        this.currentIndex = (this.currentIndex - 1 + this.images.length) % this.images.length;
        this.updateGallery();
        if (this.modalOpen) this.updateModalImage();
    }
    
    nextImage() {
        this.currentIndex = (this.currentIndex + 1) % this.images.length;
        this.updateGallery();
        if (this.modalOpen) this.updateModalImage();
    }
    
    updateGallery() {
        const image = this.images[this.currentIndex];
        const galleryImage = document.querySelector('#galleryImage');
        const imageCaption = document.querySelector('#imageCaption');
        const imageCounter = document.querySelector('#imageCounter');
        
        // Fade out/in animation
        galleryImage.style.animation = 'none';
        galleryImage.offsetHeight; // Trigger reflow
        galleryImage.style.animation = 'fadeScale 0.3s ease';
        
        galleryImage.src = image.url;
        galleryImage.alt = image.caption;
        imageCaption.textContent = image.caption;
        imageCounter.textContent = `${this.currentIndex + 1} / ${this.images.length}`;
        
        // Update active thumbnail
        this.updateActiveThumbnail();
    }
    
    renderThumbnails() {
        const container = document.querySelector('#thumbnailContainer');
        container.innerHTML = '';
        
        this.images.forEach((image, index) => {
            const thumbnail = document.createElement('div');
            thumbnail.className = 'thumbnail';
            thumbnail.setAttribute('role', 'listitem');
            thumbnail.setAttribute('aria-label', `Image ${index + 1}: ${image.caption}`);
            thumbnail.setAttribute('tabindex', '0');
            
            const img = document.createElement('img');
            img.src = image.thumbnail;
            img.alt = image.caption;
            img.loading = 'lazy';
            
            thumbnail.appendChild(img);
            thumbnail.addEventListener('click', () => {
                this.currentIndex = index;
                this.updateGallery();
                this.showToast(`Switched to ${image.caption}`, 'info');
            });
            
            // Keyboard navigation for thumbnails
            thumbnail.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.currentIndex = index;
                    this.updateGallery();
                }
            });
            
            container.appendChild(thumbnail);
        });
        
        this.updateActiveThumbnail();
    }
    
    updateActiveThumbnail() {
        const thumbnails = document.querySelectorAll('.thumbnail');
        thumbnails.forEach((thumb, index) => {
            if (index === this.currentIndex) {
                thumb.classList.add('active');
                thumb.setAttribute('aria-current', 'true');
            } else {
                thumb.classList.remove('active');
                thumb.removeAttribute('aria-current');
            }
        });
        
        // Scroll thumbnail into view
        const activeThumb = document.querySelector('.thumbnail.active');
        if (activeThumb) {
            activeThumb.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        }
    }
    
    toggleSlideshow() {
        if (this.isPlaying) {
            this.stopSlideshow();
        } else {
            this.startSlideshow();
        }
    }
    
    startSlideshow() {
        if (this.slideshowInterval) clearInterval(this.slideshowInterval);
        
        this.isPlaying = true;
        this.slideshowInterval = setInterval(() => {
            this.nextImage();
        }, 3000);
        
        const playBtn = document.querySelector('#playPauseBtn');
        playBtn.textContent = '⏸ Pause';
        playBtn.style.background = 'linear-gradient(135deg, #f56565 0%, #e53e3e 100%)';
        this.showToast('Slideshow started', 'success');
    }
    
    stopSlideshow() {
        if (this.slideshowInterval) {
            clearInterval(this.slideshowInterval);
            this.slideshowInterval = null;
        }
        
        this.isPlaying = false;
        const playBtn = document.querySelector('#playPauseBtn');
        playBtn.textContent = '▶ Play';
        playBtn.style.background = 'linear-gradient(135deg, #48bb78 0%, #38a169 100%)';
        this.showToast('Slideshow stopped', 'info');
    }
    
    toggleCommandPalette() {
        if (this.commandPaletteOpen) {
            this.closeCommandPalette();
        } else {
            this.openCommandPalette();
        }
    }
    
    openCommandPalette() {
        this.commandPaletteOpen = true;
        const palette = document.querySelector('#commandPalette');
        palette.style.display = 'flex';
        
        const input = document.querySelector('#commandInput');
        input.value = '';
        input.focus();
        
        this.selectedCommandIndex = 0;
        this.updateCommandSelection();
    }
    
    closeCommandPalette() {
        this.commandPaletteOpen = false;
        const palette = document.querySelector('#commandPalette');
        palette.style.display = 'none';
    }
    
    filterCommands(searchTerm) {
        const commands = document.querySelectorAll('.command-item');
        const term = searchTerm.toLowerCase();
        
        commands.forEach(cmd => {
            const name = cmd.querySelector('.command-name').textContent.toLowerCase();
            const desc = cmd.querySelector('.command-desc').textContent.toLowerCase();
            
            if (term === '' || name.includes(term) || desc.includes(term)) {
                cmd.style.display = 'flex';
            } else {
                cmd.style.display = 'none';
            }
        });
        
        // Reset selection
        this.selectedCommandIndex = 0;
        this.updateCommandSelection();
    }
    
    handleCommandNavigation(e) {
        const visibleCommands = Array.from(document.querySelectorAll('.command-item'))
            .filter(cmd => cmd.style.display !== 'none');
        
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            this.selectedCommandIndex = (this.selectedCommandIndex + 1) % visibleCommands.length;
            this.updateCommandSelection();
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            this.selectedCommandIndex = (this.selectedCommandIndex - 1 + visibleCommands.length) % visibleCommands.length;
            this.updateCommandSelection();
        } else if (e.key === 'Enter') {
            e.preventDefault();
            const selected = visibleCommands[this.selectedCommandIndex];
            if (selected) {
                const command = selected.dataset.command;
                this.executeCommand(command);
                this.closeCommandPalette();
            }
        }
    }
    
    updateCommandSelection() {
        const commands = document.querySelectorAll('.command-item');
        commands.forEach((cmd, index) => {
            if (index === this.selectedCommandIndex && cmd.style.display !== 'none') {
                cmd.classList.add('selected');
                cmd.scrollIntoView({ block: 'nearest' });
            } else {
                cmd.classList.remove('selected');
            }
        });
    }
    
    executeCommand(command) {
        switch(command) {
            case 'prev':
                this.previousImage();
                break;
            case 'next':
                this.nextImage();
                break;
            case 'play':
                this.toggleSlideshow();
                break;
            case 'first':
                this.currentIndex = 0;
                this.updateGallery();
                break;
            case 'last':
                this.currentIndex = this.images.length - 1;
                this.updateGallery();
                break;
            case 'modal':
                this.openModal();
                break;
            case 'close':
                this.closeCommandPalette();
                break;
        }
        this.showToast(`Executed: ${command}`, 'info');
    }
    
    openModal() {
        this.modalOpen = true;
        const modal = document.querySelector('#imageModal');
        modal.style.display = 'flex';
        this.updateModalImage();
        document.body.style.overflow = 'hidden';
        
        // Set focus to modal close button for accessibility
        setTimeout(() => {
            document.querySelector('#modalClose').focus();
        }, 100);
    }
    
    closeModal() {
        this.modalOpen = false;
        const modal = document.querySelector('#imageModal');
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
    
    updateModalImage() {
        const image = this.images[this.currentIndex];
        const modalImage = document.querySelector('#modalImage');
        const modalCaption = document.querySelector('#modalCaption');
        
        modalImage.src = image.url;
        modalImage.alt = image.caption;
        modalCaption.textContent = image.caption;
    }
    
    setupFocusManagement() {
        // Add focus-visible polyfill alternative
        const handleFirstTab = (e) => {
            if (e.key === 'Tab') {
                document.body.classList.add('user-is-tabbing');
                window.removeEventListener('keydown', handleFirstTab);
                window.addEventListener('mousedown', handleMouseDownOnce);
            }
        };
        
        const handleMouseDownOnce = () => {
            document.body.classList.remove('user-is-tabbing');
            window.removeEventListener('mousedown', handleMouseDownOnce);
            window.addEventListener('keydown', handleFirstTab);
        };
        
        window.addEventListener('keydown', handleFirstTab);
        
        // Add tabindex to interactive elements that need it
        const interactiveElements = document.querySelectorAll('button, .thumbnail, [role="button"]');
        interactiveElements.forEach(el => {
            if (!el.hasAttribute('tabindex')) {
                el.setAttribute('tabindex', '0');
            }
        });
    }
    
    showToast(message, type = 'info') {
        const toast = document.querySelector('#toast');
        toast.textContent = message;
        toast.style.display = 'block';
        
        // Set color based on type
        const colors = {
            success: '#48bb78',
            info: '#4299e1',
            warning: '#ed8936',
            error: '#f56565'
        };
        toast.style.background = colors[type] || '#333';
        
        setTimeout(() => {
            toast.style.display = 'none';
        }, 2000);
    }
}

// Initialize the app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const app = new KeyboardApp();
    window.keyboardApp = app; // For debugging
});