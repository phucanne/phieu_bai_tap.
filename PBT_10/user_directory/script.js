/**
 * User Directory - Quản lý người dùng với JSONPlaceholder API
 * Tách biệt API layer và UI layer
 */

// ==================== API LAYER ====================
const api = {
    baseURL: "https://jsonplaceholder.typicode.com",
    
    /**
     * GET /users - Lấy danh sách users
     */
    async getUsers() {
        try {
            const response = await fetch(`${this.baseURL}/users`);
            if (!response.ok) throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            return await response.json();
        } catch (error) {
            console.error("API getUsers error:", error);
            throw error;
        }
    },
    
    /**
     * GET /users/:id - Lấy chi tiết 1 user
     */
    async getUser(id) {
        try {
            const response = await fetch(`${this.baseURL}/users/${id}`);
            if (!response.ok) throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            return await response.json();
        } catch (error) {
            console.error(`API getUser error for id ${id}:`, error);
            throw error;
        }
    },
    
    /**
     * POST /users - Tạo user mới
     */
    async createUser(data) {
        try {
            const response = await fetch(`${this.baseURL}/users`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
            
            if (!response.ok) throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            return await response.json();
        } catch (error) {
            console.error("API createUser error:", error);
            throw error;
        }
    },
    
    /**
     * PUT /users/:id - Cập nhật user
     */
    async updateUser(id, data) {
        try {
            const response = await fetch(`${this.baseURL}/users/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
            
            if (!response.ok) throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            return await response.json();
        } catch (error) {
            console.error(`API updateUser error for id ${id}:`, error);
            throw error;
        }
    },
    
    /**
     * DELETE /users/:id - Xóa user
     */
    async deleteUser(id) {
        try {
            const response = await fetch(`${this.baseURL}/users/${id}`, {
                method: 'DELETE'
            });
            
            if (!response.ok) throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            return true;
        } catch (error) {
            console.error(`API deleteUser error for id ${id}:`, error);
            throw error;
        }
    }
};

// ==================== UI LAYER ====================
const ui = {
    /**
     * Render danh sách users ra giao diện
     */
    renderUsers(users) {
        const container = document.getElementById('usersContainer');
        const emptyState = document.getElementById('emptyState');
        
        if (!container) return;
        
        if (users.length === 0) {
            container.innerHTML = '';
            emptyState.classList.remove('hidden');
            return;
        }
        
        emptyState.classList.add('hidden');
        
        container.innerHTML = users.map(user => `
            <div class="user-card" data-user-id="${user.id}">
                <div class="user-name">
                    👤 ${this.escapeHtml(user.name)}
                </div>
                <div class="user-email">
                    📧 ${this.escapeHtml(user.email)}
                </div>
                <div class="user-phone">
                    📱 ${this.escapeHtml(user.phone || 'Chưa cập nhật')}
                </div>
                <div class="user-company">
                    🏢 ${this.escapeHtml(user.company?.name || 'Chưa cập nhật')}
                </div>
                <div class="user-website">
                    🌐 ${this.escapeHtml(user.website || 'Chưa cập nhật')}
                </div>
                ${user.address ? `
                    <div class="user-address">
                        📍 ${this.escapeHtml(this.formatAddress(user.address))}
                    </div>
                ` : ''}
                <div class="card-actions">
                    <button class="btn-edit" onclick="app.editUser(${user.id})">
                        ✏️ Sửa
                    </button>
                    <button class="btn-delete" onclick="app.deleteUser(${user.id})">
                        🗑️ Xóa
                    </button>
                </div>
            </div>
        `).join('');
    },
    
    /**
     * Format địa chỉ từ object
     */
    formatAddress(address) {
        if (!address) return '';
        const parts = [];
        if (address.street) parts.push(address.street);
        if (address.suite) parts.push(address.suite);
        if (address.city) parts.push(address.city);
        return parts.join(', ');
    },
    
    /**
     * Escape HTML để tránh XSS
     */
    escapeHtml(str) {
        if (!str) return '';
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    },
    
    /**
     * Hiển thị skeleton loader
     */
    showLoading() {
        const skeleton = document.getElementById('skeletonLoader');
        const container = document.getElementById('usersContainer');
        const emptyState = document.getElementById('emptyState');
        
        if (skeleton) skeleton.classList.remove('hidden');
        if (container) container.innerHTML = '';
        if (emptyState) emptyState.classList.add('hidden');
    },
    
    /**
     * Ẩn skeleton loader
     */
    hideLoading() {
        const skeleton = document.getElementById('skeletonLoader');
        if (skeleton) skeleton.classList.add('hidden');
    },
    
    /**
     * Hiển thị error message
     */
    showError(message) {
        this.showToast(message, 'error');
    },
    
    /**
     * Hiển thị success message
     */
    showSuccess(message) {
        this.showToast(message, 'success');
    },
    
    /**
     * Hiển thị toast notification
     */
    showToast(message, type = 'info') {
        const toast = document.getElementById('toast');
        if (!toast) return;
        
        toast.textContent = message;
        toast.className = `toast ${type}`;
        toast.classList.remove('hidden');
        
        setTimeout(() => {
            toast.classList.add('hidden');
        }, 3000);
    },
    
    /**
     * Mở modal form
     */
    openModal(title, data = null) {
        const modal = document.getElementById('modal');
        const modalTitle = document.getElementById('modalTitle');
        const form = document.getElementById('userForm');
        
        if (!modal) return;
        
        modalTitle.textContent = title;
        form.reset();
        
        if (data) {
            document.getElementById('userName').value = data.name || '';
            document.getElementById('userEmail').value = data.email || '';
            document.getElementById('userPhone').value = data.phone || '';
            document.getElementById('userWebsite').value = data.website || '';
            document.getElementById('userCompany').value = data.company?.name || '';
            
            if (data.address) {
                const addressStr = this.formatAddress(data.address);
                document.getElementById('userAddress').value = addressStr;
            }
        }
        
        modal.classList.remove('hidden');
    },
    
    /**
     * Đóng modal
     */
    closeModal() {
        const modal = document.getElementById('modal');
        if (modal) modal.classList.add('hidden');
    },
    
    /**
     * Lấy dữ liệu từ form
     */
    getFormData() {
        const addressText = document.getElementById('userAddress').value;
        const addressParts = addressText.split(',').map(p => p.trim());
        
        return {
            name: document.getElementById('userName').value,
            email: document.getElementById('userEmail').value,
            phone: document.getElementById('userPhone').value,
            website: document.getElementById('userWebsite').value,
            company: {
                name: document.getElementById('userCompany').value
            },
            address: {
                street: addressParts[0] || '',
                suite: addressParts[1] || '',
                city: addressParts[2] || '',
                zipcode: ''
            }
        };
    }
};

// ==================== APP CONTROLLER ====================
class UserDirectory {
    constructor() {
        this.users = [];
        this.filteredUsers = [];
        this.currentEditId = null;
        this.init();
    }
    
    /**
     * Khởi tạo ứng dụng
     */
    async init() {
        this.cacheElements();
        this.bindEvents();
        await this.loadUsers();
    }
    
    /**
     * Cache DOM elements
     */
    cacheElements() {
        this.searchInput = document.getElementById('searchInput');
        this.addUserBtn = document.getElementById('addUserBtn');
        this.closeModalBtn = document.getElementById('closeModal');
        this.cancelBtn = document.getElementById('cancelBtn');
        this.userForm = document.getElementById('userForm');
    }
    
    /**
     * Bind events
     */
    bindEvents() {
        if (this.addUserBtn) {
            this.addUserBtn.addEventListener('click', () => this.openAddModal());
        }
        
        if (this.closeModalBtn) {
            this.closeModalBtn.addEventListener('click', () => ui.closeModal());
        }
        
        if (this.cancelBtn) {
            this.cancelBtn.addEventListener('click', () => ui.closeModal());
        }
        
        if (this.userForm) {
            this.userForm.addEventListener('submit', (e) => this.handleSubmit(e));
        }
        
        if (this.searchInput) {
            this.searchInput.addEventListener('input', () => this.filterUsers());
        }
        
        // Click outside modal to close
        window.addEventListener('click', (e) => {
            const modal = document.getElementById('modal');
            if (e.target === modal) {
                ui.closeModal();
            }
        });
    }
    
    /**
     * Load danh sách users từ API
     */
    async loadUsers() {
        ui.showLoading();
        
        try {
            this.users = await api.getUsers();
            this.filteredUsers = [...this.users];
            ui.renderUsers(this.filteredUsers);
            ui.showSuccess(`Đã tải ${this.users.length} người dùng`);
        } catch (error) {
            console.error('Load users failed:', error);
            ui.showError('Không thể tải danh sách người dùng. Vui lòng kiểm tra kết nối mạng.');
            this.users = [];
            this.filteredUsers = [];
            ui.renderUsers([]);
        } finally {
            ui.hideLoading();
        }
    }
    
    /**
     * Lọc users theo name hoặc email
     */
    filterUsers() {
        const keyword = this.searchInput.value.toLowerCase().trim();
        
        if (!keyword) {
            this.filteredUsers = [...this.users];
        } else {
            this.filteredUsers = this.users.filter(user => 
                user.name.toLowerCase().includes(keyword) ||
                user.email.toLowerCase().includes(keyword)
            );
        }
        
        ui.renderUsers(this.filteredUsers);
    }
    
    /**
     * Mở modal thêm mới
     */
    openAddModal() {
        this.currentEditId = null;
        ui.openModal('Thêm người dùng mới');
    }
    
    /**
     * Mở modal chỉnh sửa
     */
    async editUser(id) {
        try {
            ui.showLoading();
            const user = await api.getUser(id);
            this.currentEditId = id;
            ui.openModal('Chỉnh sửa người dùng', user);
            ui.hideLoading();
        } catch (error) {
            ui.hideLoading();
            ui.showError('Không thể tải thông tin người dùng');
        }
    }
    
    /**
     * Xóa user
     */
    async deleteUser(id) {
        const user = this.users.find(u => u.id === id);
        const confirmMsg = `Bạn có chắc muốn xóa người dùng "${user?.name}"?`;
        
        if (!confirm(confirmMsg)) return;
        
        ui.showLoading();
        
        try {
            await api.deleteUser(id);
            
            // Xóa khỏi mảng users
            this.users = this.users.filter(u => u.id !== id);
            this.filteredUsers = this.filteredUsers.filter(u => u.id !== id);
            
            ui.renderUsers(this.filteredUsers);
            ui.showSuccess('Xóa người dùng thành công');
        } catch (error) {
            console.error('Delete failed:', error);
            ui.showError('Không thể xóa người dùng. Vui lòng thử lại.');
        } finally {
            ui.hideLoading();
        }
    }
    
    /**
     * Xử lý submit form
     */
    async handleSubmit(e) {
        e.preventDefault();
        
        const formData = ui.getFormData();
        
        // Validation
        if (!formData.name || !formData.email) {
            ui.showError('Vui lòng nhập đầy đủ họ tên và email');
            return;
        }
        
        if (!this.validateEmail(formData.email)) {
            ui.showError('Email không hợp lệ');
            return;
        }
        
        ui.showLoading();
        
        try {
            if (this.currentEditId) {
                // UPDATE
                const updatedUser = await api.updateUser(this.currentEditId, formData);
                const index = this.users.findIndex(u => u.id === this.currentEditId);
                
                if (index !== -1) {
                    this.users[index] = { ...this.users[index], ...updatedUser };
                }
                
                ui.showSuccess('Cập nhật người dùng thành công');
            } else {
                // CREATE
                const newUser = await api.createUser(formData);
                newUser.id = Date.now(); // JSONPlaceholder trả về id nhưng không real
                this.users.push(newUser);
                ui.showSuccess('Thêm người dùng thành công');
            }
            
            // Refresh display
            this.filterUsers();
            ui.closeModal();
            this.userForm.reset();
            
        } catch (error) {
            console.error('Submit failed:', error);
            ui.showError('Có lỗi xảy ra. Vui lòng thử lại.');
        } finally {
            ui.hideLoading();
        }
    }
    
    /**
     * Validate email
     */
    validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }
}

// Khởi tạo ứng dụng
const app = new UserDirectory();

// Export cho global scope
window.app = app;
window.ui = ui;
window.api = api;