/**
 * Utility Functions for Banking Application
 */

// ==================== VALIDATION HELPERS ====================

/**
 * Validate email format
 * @param {string} email 
 * @returns {boolean}
 */
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Validate phone number (10 digits)
 * @param {string} phone 
 * @returns {boolean}
 */
function isValidPhone(phone) {
    const phoneRegex = /^[0-9]{10}$/;
    return phoneRegex.test(phone.replace(/\s/g, ''));
}

/**
 * Check password strength
 * @param {string} password 
 * @returns {{valid: boolean, message: string, strength: number}}
 */
function checkPasswordStrength(password) {
    const result = {
        valid: false,
        message: '',
        strength: 0
    };

    if (password.length < 8) {
        result.message = 'Password must be at least 8 characters';
        return result;
    }
    result.strength++;

    if (!/[a-z]/.test(password)) {
        result.message = 'Password must contain a lowercase letter';
        return result;
    }
    result.strength++;

    if (!/[A-Z]/.test(password)) {
        result.message = 'Password must contain an uppercase letter';
        return result;
    }
    result.strength++;

    if (!/[0-9]/.test(password)) {
        result.message = 'Password must contain a number';
        return result;
    }
    result.strength++;

    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
        result.message = 'Password must contain a special character';
        return result;
    }
    result.strength++;

    result.valid = true;
    result.message = 'Password is strong';
    return result;
}

/**
 * Validate required fields
 * @param {Object} fields - Object with field names and values
 * @returns {{valid: boolean, errors: Object}}
 */
function validateRequired(fields) {
    const errors = {};
    let valid = true;

    for (const [key, value] of Object.entries(fields)) {
        if (!value || (typeof value === 'string' && value.trim() === '')) {
            errors[key] = 'This field is required';
            valid = false;
        }
    }

    return { valid, errors };
}

// ==================== FORMATTING HELPERS ====================

/**
 * Format currency (Indian Rupees)
 * @param {number} amount 
 * @returns {string}
 */
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2
    }).format(amount);
}

/**
 * Format date
 * @param {string|Date} date 
 * @param {boolean} includeTime 
 * @returns {string}
 */
function formatDate(date, includeTime = false) {
    const d = new Date(date);
    const options = {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    };

    if (includeTime) {
        options.hour = '2-digit';
        options.minute = '2-digit';
    }

    return d.toLocaleDateString('en-IN', options);
}

/**
 * Mask account number (show last 4 digits)
 * @param {string} accountNumber 
 * @returns {string}
 */
function maskAccountNumber(accountNumber) {
    if (accountNumber.length <= 4) return accountNumber;
    const masked = '*'.repeat(accountNumber.length - 4);
    return masked + accountNumber.slice(-4);
}

// ==================== GENERATION HELPERS ====================

/**
 * Generate unique account number
 * @returns {string}
 */
function generateAccountNumber() {
    const prefix = '1001'; // Bank code
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return prefix + timestamp + random;
}

/**
 * Generate transaction reference
 * @returns {string}
 */
function generateTransactionRef() {
    const prefix = 'TXN';
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `${prefix}${timestamp}${random}`;
}

// ==================== CRYPTO HELPERS ====================

/**
 * Hash password using SHA-256
 * @param {string} password 
 * @returns {Promise<string>}
 */
async function hashPassword(password) {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// ==================== UI HELPERS ====================

/**
 * Show toast notification
 * @param {string} message 
 * @param {string} type - 'success', 'error', 'warning', 'info'
 * @param {number} duration - Duration in milliseconds
 */
function showToast(message, type = 'info', duration = 3000) {
    // Remove existing toasts
    const existingToast = document.querySelector('.toast');
    if (existingToast) {
        existingToast.remove();
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <div class="toast-content">
            <span class="toast-icon">${getToastIcon(type)}</span>
            <span class="toast-message">${message}</span>
        </div>
    `;

    document.body.appendChild(toast);

    // Trigger animation
    setTimeout(() => toast.classList.add('show'), 10);

    // Remove toast
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, duration);
}

function getToastIcon(type) {
    const icons = {
        success: '✓',
        error: '✕',
        warning: '⚠',
        info: 'ℹ'
    };
    return icons[type] || icons.info;
}

/**
 * Show loading spinner
 * @param {boolean} show 
 */
function showLoading(show) {
    let loader = document.querySelector('.global-loader');
    
    if (show) {
        if (!loader) {
            loader = document.createElement('div');
            loader.className = 'global-loader';
            loader.innerHTML = `
                <div class="loader-backdrop"></div>
                <div class="loader-spinner"></div>
            `;
            document.body.appendChild(loader);
        }
        loader.classList.add('show');
    } else if (loader) {
        loader.classList.remove('show');
    }
}

/**
 * Show form field error
 * @param {HTMLElement} field 
 * @param {string} message 
 */
function showFieldError(field, message) {
    clearFieldError(field);
    field.classList.add('error');
    
    const errorDiv = document.createElement('div');
    errorDiv.className = 'field-error';
    errorDiv.textContent = message;
    
    field.parentNode.appendChild(errorDiv);
}

/**
 * Clear form field error
 * @param {HTMLElement} field 
 */
function clearFieldError(field) {
    field.classList.remove('error');
    const errorDiv = field.parentNode.querySelector('.field-error');
    if (errorDiv) {
        errorDiv.remove();
    }
}

/**
 * Clear all form errors
 * @param {HTMLFormElement} form 
 */
function clearAllErrors(form) {
    form.querySelectorAll('.error').forEach(el => el.classList.remove('error'));
    form.querySelectorAll('.field-error').forEach(el => el.remove());
}

// ==================== DOM HELPERS ====================

/**
 * Get form data as object
 * @param {HTMLFormElement} form 
 * @returns {Object}
 */
function getFormData(form) {
    const formData = new FormData(form);
    const data = {};
    for (const [key, value] of formData.entries()) {
        data[key] = value;
    }
    return data;
}

/**
 * Debounce function
 * @param {Function} func 
 * @param {number} wait 
 * @returns {Function}
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Export utilities
window.BankUtils = {
    // Validation
    isValidEmail,
    isValidPhone,
    checkPasswordStrength,
    validateRequired,
    // Formatting
    formatCurrency,
    formatDate,
    maskAccountNumber,
    // Generation
    generateAccountNumber,
    generateTransactionRef,
    // Crypto
    hashPassword,
    // UI
    showToast,
    showLoading,
    showFieldError,
    clearFieldError,
    clearAllErrors,
    // DOM
    getFormData,
    debounce
};
