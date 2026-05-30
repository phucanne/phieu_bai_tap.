// Form Validator - Complete Real-time Validation System

class FormValidator {
    constructor() {
        this.form = document.querySelector('#registerForm');
        this.fields = {
            name: {
                element: document.querySelector('#fullName'),
                valid: false,
                validate: (value) => this.validateName(value)
            },
            email: {
                element: document.querySelector('#email'),
                valid: false,
                validate: (value) => this.validateEmail(value)
            },
            password: {
                element: document.querySelector('#password'),
                valid: false,
                validate: (value) => this.validatePassword(value)
            },
            confirmPassword: {
                element: document.querySelector('#confirmPassword'),
                valid: false,
                validate: (value) => this.validateConfirmPassword(value)
            },
            phone: {
                element: document.querySelector('#phone'),
                valid: false,
                validate: (value) => this.validatePhone(value)
            }
        };
        
        this.passwordStrength = {
            level: 0,
            text: '',
            requirements: {
                length: false,
                lowercase: false,
                uppercase: false,
                number: false,
                special: false
            }
        };
        
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.setupPasswordToggle();
        this.updateSubmitButton();
    }
    
    bindEvents() {
        // Add real-time validation on input
        for (const [key, field] of Object.entries(this.fields)) {
            field.element.addEventListener('input', (e) => {
                const isValid = field.validate(e.target.value);
                field.valid = isValid;
                this.updateFieldUI(key, isValid, e.target.value);
                this.updateSubmitButton();
            });
            
            // Trigger initial validation
            field.validate(field.element.value);
        }
        
        // Form submit
        this.form.addEventListener('submit', (e) => {
            e.preventDefault();
            if (this.isFormValid()) {
                this.showSuccessModal();
            }
        });
    }
    
    // Validation Functions
    validateName(value) {
        const trimmed = value.trim();
        // 2-50 characters, letters, spaces, and hyphens
        const regex = /^[a-zA-ZÀ-ỹ\s\-']{2,50}$/;
        return regex.test(trimmed);
    }
    
    validateEmail(value) {
        const trimmed = value.trim();
        // Standard email regex
        const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        return regex.test(trimmed);
    }
    
    validatePassword(value) {
        // Reset requirements
        this.passwordStrength.requirements = {
            length: value.length >= 8,
            lowercase: /[a-z]/.test(value),
            uppercase: /[A-Z]/.test(value),
            number: /[0-9]/.test(value),
            special: /[!@#$%^&*(),.?":{}|<>]/.test(value)
        };
        
        // Count valid requirements
        const validCount = Object.values(this.passwordStrength.requirements).filter(v => v === true).length;
        
        // Determine strength level
        if (value.length === 0) {
            this.passwordStrength.level = 0;
            this.passwordStrength.text = 'Enter password';
        } else if (validCount <= 2) {
            this.passwordStrength.level = 1;
            this.passwordStrength.text = 'Weak';
        } else if (validCount <= 4) {
            this.passwordStrength.level = 2;
            this.passwordStrength.text = 'Medium';
        } else {
            this.passwordStrength.level = 3;
            this.passwordStrength.text = 'Strong';
        }
        
        // Update UI
        this.updateStrengthMeter();
        this.updatePasswordRequirements();
        
        // Password is valid if at least 8 chars and has 3+ requirements
        return value.length >= 8 && validCount >= 3;
    }
    
    validateConfirmPassword(value) {
        const password = this.fields.password.element.value;
        return value === password && value.length > 0;
    }
    
    validatePhone(value) {
        // Remove any non-digit characters
        const digits = value.replace(/\D/g, '');
        
        // Format phone number as user types
        if (digits.length > 0) {
            let formatted = '';
            if (digits.length <= 4) {
                formatted = digits;
            } else if (digits.length <= 7) {
                formatted = `${digits.slice(0, 4)}-${digits.slice(4)}`;
            } else {
                formatted = `${digits.slice(0, 4)}-${digits.slice(4, 7)}-${digits.slice(7, 10)}`;
            }
            
            // Update input value without triggering loop
            if (this.fields.phone.element.value !== formatted) {
                this.fields.phone.element.value = formatted;
            }
        }
        
        // Validate: exactly 10 digits
        return digits.length === 10;
    }
    
    // UI Update Functions
    updateFieldUI(fieldKey, isValid, value) {
        const field = this.fields[fieldKey];
        const input = field.element;
        const errorDiv = input.closest('.form-group').querySelector('.error-message');
        
        // Update input styling
        if (value.length > 0) {
            if (isValid) {
                input.classList.add('valid');
                input.classList.remove('invalid');
                errorDiv.textContent = '';
            } else {
                input.classList.add('invalid');
                input.classList.remove('valid');
                errorDiv.textContent = this.getErrorMessage(fieldKey);
            }
        } else {
            input.classList.remove('valid', 'invalid');
            errorDiv.textContent = '';
        }
        
        // Special handling for confirm password (needs to check against password)
        if (fieldKey === 'confirmPassword' && this.fields.password.element.value) {
            const passwordValid = this.fields.password.valid;
            if (value && !isValid && passwordValid) {
                errorDiv.textContent = 'Passwords do not match';
            }
        }
    }
    
    getErrorMessage(fieldKey) {
        const messages = {
            name: 'Name must be 2-50 characters (letters, spaces, hyphens only)',
            email: 'Please enter a valid email address (e.g., name@domain.com)',
            password: 'Password must be at least 8 characters with 3+ strength requirements',
            confirmPassword: 'Passwords do not match',
            phone: 'Phone number must be exactly 10 digits'
        };
        return messages[fieldKey] || 'Invalid input';
    }
    
    updateStrengthMeter() {
        const strengthBar = document.querySelector('#strengthLevel');
        const strengthText = document.querySelector('#strengthText');
        
        const colors = {
            0: '#e0e0e0',
            1: '#f56565',  // Weak - Red
            2: '#ed8936',  // Medium - Orange
            3: '#48bb78'   // Strong - Green
        };
        
        const widths = {
            0: '0%',
            1: '33%',
            2: '66%',
            3: '100%'
        };
        
        strengthBar.style.width = widths[this.passwordStrength.level];
        strengthBar.style.background = colors[this.passwordStrength.level];
        strengthText.textContent = this.passwordStrength.text;
        
        // Update text color
        const colorsText = {
            0: '#999',
            1: '#f56565',
            2: '#ed8936',
            3: '#48bb78'
        };
        strengthText.style.color = colorsText[this.passwordStrength.level];
    }
    
    updatePasswordRequirements() {
        const requirements = this.passwordStrength.requirements;
        
        const reqElements = {
            length: document.querySelector('#req-length'),
            lowercase: document.querySelector('#req-lowercase'),
            uppercase: document.querySelector('#req-uppercase'),
            number: document.querySelector('#req-number'),
            special: document.querySelector('#req-special')
        };
        
        for (const [key, element] of Object.entries(reqElements)) {
            if (requirements[key]) {
                element.classList.add('valid');
            } else {
                element.classList.remove('valid');
            }
        }
    }
    
    setupPasswordToggle() {
        const toggleButtons = document.querySelectorAll('.toggle-password');
        
        toggleButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const targetId = btn.dataset.target;
                const input = document.querySelector(`#${targetId}`);
                const type = input.type === 'password' ? 'text' : 'password';
                input.type = type;
                btn.textContent = type === 'password' ? '👁️' : '🔒';
            });
        });
    }
    
    isFormValid() {
        for (const field of Object.values(this.fields)) {
            if (!field.valid) return false;
        }
        return true;
    }
    
    updateSubmitButton() {
        const submitBtn = document.querySelector('#submitBtn');
        const isValid = this.isFormValid();
        
        submitBtn.disabled = !isValid;
        
        if (isValid) {
            submitBtn.style.opacity = '1';
        } else {
            submitBtn.style.opacity = '0.5';
        }
    }
    
    getFormData() {
        return {
            fullName: this.fields.name.element.value.trim(),
            email: this.fields.email.element.value.trim(),
            password: '********', // Don't show actual password
            phone: this.fields.phone.element.value
        };
    }
    
    showSuccessModal() {
        const data = this.getFormData();
        const modal = document.querySelector('#successModal');
        const modalBody = document.querySelector('#modalBody');
        
        modalBody.innerHTML = `
            <div class="info-row">
                <div class="info-label">👤 Full Name:</div>
                <div class="info-value">${this.escapeHtml(data.fullName)}</div>
            </div>
            <div class="info-row">
                <div class="info-label">📧 Email:</div>
                <div class="info-value">${this.escapeHtml(data.email)}</div>
            </div>
            <div class="info-row">
                <div class="info-label">🔒 Password:</div>
                <div class="info-value">${data.password}</div>
            </div>
            <div class="info-row">
                <div class="info-label">📞 Phone:</div>
                <div class="info-value">${this.escapeHtml(data.phone)}</div>
            </div>
            <div class="info-row">
                <div class="info-label">✅ Status:</div>
                <div class="info-value" style="color: #48bb78;">Registration Complete!</div>
            </div>
        `;
        
        modal.style.display = 'block';
        
        // Optional: Reset form after modal close
        window.currentModal = modal;
    }
    
    escapeHtml(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
}

// Modal close function
function closeModal() {
    const modal = document.querySelector('#successModal');
    modal.style.display = 'none';
    
    // Optional: Reset form
    const form = document.querySelector('#registerForm');
    form.reset();
    
    // Reset validation states
    const inputs = document.querySelectorAll('.input-wrapper input');
    inputs.forEach(input => {
        input.classList.remove('valid', 'invalid');
    });
    
    const errorMessages = document.querySelectorAll('.error-message');
    errorMessages.forEach(msg => {
        msg.textContent = '';
    });
}

// Close modal on escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        const modal = document.querySelector('#successModal');
        if (modal.style.display === 'block') {
            closeModal();
        }
    }
});

// Click outside modal to close
window.addEventListener('click', (e) => {
    const modal = document.querySelector('#successModal');
    if (e.target === modal) {
        closeModal();
    }
});

// Initialize the form validator
const formValidator = new FormValidator();