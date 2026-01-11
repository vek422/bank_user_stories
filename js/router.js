/**
 * Router - Page Navigation and Route Protection
 */

// Define route configurations
const ROUTES = {
    public: ['/pages/login.html', '/pages/register.html', '/index.html', '/'],
    protected: ['/pages/dashboard.html', '/pages/create-account.html', '/pages/transfer.html'],
    authRedirect: '/pages/login.html',
    dashboardRedirect: '/pages/dashboard.html'
};

/**
 * Initialize router and check route protection
 */
function initRouter() {
    const currentPath = window.location.pathname;
    
    // Normalize path
    const normalizedPath = currentPath.endsWith('/') ? currentPath + 'index.html' : currentPath;
    
    const isPublicRoute = ROUTES.public.some(route => normalizedPath.endsWith(route));
    const isProtectedRoute = ROUTES.protected.some(route => normalizedPath.endsWith(route));
    
    if (isProtectedRoute) {
        // Protected route - require authentication
        const user = BankAuth.requireAuth();
        if (user) {
            // Update UI with user info
            updateUserUI(user);
        }
    } else if (isPublicRoute && !normalizedPath.endsWith('/index.html') && !normalizedPath.endsWith('/')) {
        // Public route (login/register) - redirect if already authenticated
        BankAuth.redirectIfAuthenticated();
    }
}

/**
 * Navigate to a page
 * @param {string} path - Page path
 */
function navigateTo(path) {
    window.location.href = path;
}

/**
 * Update UI elements with current user information
 * @param {Object} user 
 */
function updateUserUI(user) {
    // Update user name displays
    const userNameElements = document.querySelectorAll('[data-user-name]');
    userNameElements.forEach(el => {
        el.textContent = user.name;
    });

    // Update user email displays
    const userEmailElements = document.querySelectorAll('[data-user-email]');
    userEmailElements.forEach(el => {
        el.textContent = user.email;
    });

    // Setup logout buttons
    const logoutButtons = document.querySelectorAll('[data-logout]');
    logoutButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            BankAuth.logout();
        });
    });
}

/**
 * Add navigation event listeners
 */
function setupNavigation() {
    // Handle all navigation links
    document.querySelectorAll('[data-nav]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const path = link.getAttribute('data-nav');
            navigateTo(path);
        });
    });
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', async () => {
    // Initialize database first
    await BankDB.initDB();
    
    // Initialize router
    initRouter();
    
    // Setup navigation
    setupNavigation();
});

// Export router functions
window.BankRouter = {
    initRouter,
    navigateTo,
    updateUserUI,
    setupNavigation,
    ROUTES
};
