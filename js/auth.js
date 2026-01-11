/**
 * Authentication Service for Banking Application
 * Handles user registration, login, logout, and session management
 */

const SESSION_KEY = 'bankapp_session';
const SESSION_EXPIRY_KEY = 'bankapp_session_expiry';
const SESSION_DURATION = 24 * 60 * 60 * 1000; // 24 hours
const EXTENDED_SESSION_DURATION = 7 * 24 * 60 * 60 * 1000; // 7 days

/**
 * Register a new customer
 * @param {Object} userData - User data
 * @returns {Promise<{success: boolean, message: string, customerId?: number}>}
 */
async function register(userData) {
    try {
        const { name, email, password, phone } = userData;

        // Validate required fields
        const requiredCheck = BankUtils.validateRequired({ name, email, password, phone });
        if (!requiredCheck.valid) {
            return { success: false, message: 'All fields are required' };
        }

        // Validate email
        if (!BankUtils.isValidEmail(email)) {
            return { success: false, message: 'Invalid email format' };
        }

        // Validate phone
        if (!BankUtils.isValidPhone(phone)) {
            return { success: false, message: 'Invalid phone number (10 digits required)' };
        }

        // Validate password strength
        const passwordCheck = BankUtils.checkPasswordStrength(password);
        if (!passwordCheck.valid) {
            return { success: false, message: passwordCheck.message };
        }

        // Check if email already exists
        const existingCustomer = await BankDB.getCustomerByEmail(email.toLowerCase());
        if (existingCustomer) {
            return { success: false, message: 'Email already registered' };
        }

        // Hash password
        const passwordHash = await BankUtils.hashPassword(password);

        // Create customer
        const customerId = await BankDB.addCustomer({
            name: name.trim(),
            email: email.toLowerCase().trim(),
            passwordHash,
            phone: phone.trim()
        });

        return { success: true, message: 'Registration successful', customerId };
    } catch (error) {
        console.error('Registration error:', error);
        return { success: false, message: 'Registration failed. Please try again.' };
    }
}

/**
 * Login a customer
 * @param {string} email 
 * @param {string} password 
 * @param {boolean} rememberMe 
 * @returns {Promise<{success: boolean, message: string, customer?: Object}>}
 */
async function login(email, password, rememberMe = false) {
    try {
        // Validate inputs
        if (!email || !password) {
            return { success: false, message: 'Email and password are required' };
        }

        // Get customer by email
        const customer = await BankDB.getCustomerByEmail(email.toLowerCase());
        if (!customer) {
            return { success: false, message: 'Invalid email or password' };
        }

        // Verify password
        const passwordHash = await BankUtils.hashPassword(password);
        if (customer.passwordHash !== passwordHash) {
            return { success: false, message: 'Invalid email or password' };
        }

        // Create session
        const sessionData = {
            customerId: customer.id,
            name: customer.name,
            email: customer.email
        };

        const duration = rememberMe ? EXTENDED_SESSION_DURATION : SESSION_DURATION;
        const expiry = Date.now() + duration;

        localStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));
        localStorage.setItem(SESSION_EXPIRY_KEY, expiry.toString());

        return { 
            success: true, 
            message: 'Login successful', 
            customer: { id: customer.id, name: customer.name, email: customer.email }
        };
    } catch (error) {
        console.error('Login error:', error);
        return { success: false, message: 'Login failed. Please try again.' };
    }
}

/**
 * Logout current user
 */
function logout() {
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(SESSION_EXPIRY_KEY);
    window.location.href = '/pages/login.html';
}

/**
 * Get current logged-in user
 * @returns {Object|null}
 */
function getCurrentUser() {
    try {
        const sessionData = localStorage.getItem(SESSION_KEY);
        const expiry = localStorage.getItem(SESSION_EXPIRY_KEY);

        if (!sessionData || !expiry) {
            return null;
        }

        // Check if session expired
        if (Date.now() > parseInt(expiry)) {
            logout();
            return null;
        }

        return JSON.parse(sessionData);
    } catch (error) {
        console.error('Get current user error:', error);
        return null;
    }
}

/**
 * Check if user is authenticated
 * @returns {boolean}
 */
function isAuthenticated() {
    return getCurrentUser() !== null;
}

/**
 * Require authentication - redirect to login if not authenticated
 * @returns {Object|null} - Current user or null (and redirect)
 */
function requireAuth() {
    const user = getCurrentUser();
    if (!user) {
        const currentPath = window.location.pathname;
        localStorage.setItem('bankapp_redirect', currentPath);
        window.location.href = '/pages/login.html';
        return null;
    }
    return user;
}

/**
 * Redirect if already authenticated (for login/register pages)
 */
function redirectIfAuthenticated() {
    if (isAuthenticated()) {
        const redirect = localStorage.getItem('bankapp_redirect') || '/pages/dashboard.html';
        localStorage.removeItem('bankapp_redirect');
        window.location.href = redirect;
    }
}

/**
 * Get full customer data from database
 * @returns {Promise<Object|null>}
 */
async function getFullCustomerData() {
    const user = getCurrentUser();
    if (!user) return null;

    try {
        const customer = await BankDB.getCustomer(user.customerId);
        return customer;
    } catch (error) {
        console.error('Get full customer data error:', error);
        return null;
    }
}

// Export authentication functions
window.BankAuth = {
    register,
    login,
    logout,
    getCurrentUser,
    isAuthenticated,
    requireAuth,
    redirectIfAuthenticated,
    getFullCustomerData
};
