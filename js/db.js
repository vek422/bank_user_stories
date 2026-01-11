/**
 * IndexedDB Database Layer for Banking Application
 * Handles all data persistence operations
 */

const DB_NAME = 'BankingAppDB';
const DB_VERSION = 1;

let db = null;

/**
 * Initialize the IndexedDB database
 * @returns {Promise<IDBDatabase>}
 */
async function initDB() {
    return new Promise((resolve, reject) => {
        if (db) {
            resolve(db);
            return;
        }

        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onerror = () => {
            reject(new Error('Failed to open database'));
        };

        request.onsuccess = (event) => {
            db = event.target.result;
            resolve(db);
        };

        request.onupgradeneeded = (event) => {
            const database = event.target.result;

            // Customers Store
            if (!database.objectStoreNames.contains('customers')) {
                const customerStore = database.createObjectStore('customers', {
                    keyPath: 'id',
                    autoIncrement: true
                });
                customerStore.createIndex('email', 'email', { unique: true });
                customerStore.createIndex('phone', 'phone', { unique: false });
            }

            // Accounts Store
            if (!database.objectStoreNames.contains('accounts')) {
                const accountStore = database.createObjectStore('accounts', {
                    keyPath: 'id',
                    autoIncrement: true
                });
                accountStore.createIndex('customerId', 'customerId', { unique: false });
                accountStore.createIndex('accountNumber', 'accountNumber', { unique: true });
            }

            // Transactions Store
            if (!database.objectStoreNames.contains('transactions')) {
                const transactionStore = database.createObjectStore('transactions', {
                    keyPath: 'id',
                    autoIncrement: true
                });
                transactionStore.createIndex('fromAccountId', 'fromAccountId', { unique: false });
                transactionStore.createIndex('toAccountId', 'toAccountId', { unique: false });
                transactionStore.createIndex('date', 'date', { unique: false });
            }
        };
    });
}

/**
 * Get database instance
 * @returns {Promise<IDBDatabase>}
 */
async function getDB() {
    if (!db) {
        await initDB();
    }
    return db;
}

// ==================== CUSTOMER OPERATIONS ====================

/**
 * Add a new customer
 * @param {Object} customer - Customer data
 * @returns {Promise<number>} - Customer ID
 */
async function addCustomer(customer) {
    const database = await getDB();
    return new Promise((resolve, reject) => {
        const transaction = database.transaction(['customers'], 'readwrite');
        const store = transaction.objectStore('customers');
        
        const customerData = {
            ...customer,
            createdAt: new Date().toISOString()
        };
        
        const request = store.add(customerData);
        
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(new Error('Email already exists'));
    });
}

/**
 * Get customer by ID
 * @param {number} id - Customer ID
 * @returns {Promise<Object|null>}
 */
async function getCustomer(id) {
    const database = await getDB();
    return new Promise((resolve, reject) => {
        const transaction = database.transaction(['customers'], 'readonly');
        const store = transaction.objectStore('customers');
        const request = store.get(id);
        
        request.onsuccess = () => resolve(request.result || null);
        request.onerror = () => reject(new Error('Failed to get customer'));
    });
}

/**
 * Get customer by email
 * @param {string} email - Customer email
 * @returns {Promise<Object|null>}
 */
async function getCustomerByEmail(email) {
    const database = await getDB();
    return new Promise((resolve, reject) => {
        const transaction = database.transaction(['customers'], 'readonly');
        const store = transaction.objectStore('customers');
        const index = store.index('email');
        const request = index.get(email);
        
        request.onsuccess = () => resolve(request.result || null);
        request.onerror = () => reject(new Error('Failed to get customer'));
    });
}

// ==================== ACCOUNT OPERATIONS ====================

/**
 * Add a new bank account
 * @param {Object} account - Account data
 * @returns {Promise<number>} - Account ID
 */
async function addAccount(account) {
    const database = await getDB();
    return new Promise((resolve, reject) => {
        const transaction = database.transaction(['accounts'], 'readwrite');
        const store = transaction.objectStore('accounts');
        
        const accountData = {
            ...account,
            createdAt: new Date().toISOString(),
            isActive: true
        };
        
        const request = store.add(accountData);
        
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(new Error('Failed to create account'));
    });
}

/**
 * Get all accounts for a customer
 * @param {number} customerId - Customer ID
 * @returns {Promise<Array>}
 */
async function getAccountsByCustomer(customerId) {
    const database = await getDB();
    return new Promise((resolve, reject) => {
        const transaction = database.transaction(['accounts'], 'readonly');
        const store = transaction.objectStore('accounts');
        const index = store.index('customerId');
        const request = index.getAll(customerId);
        
        request.onsuccess = () => resolve(request.result || []);
        request.onerror = () => reject(new Error('Failed to get accounts'));
    });
}

/**
 * Get account by account number
 * @param {string} accountNumber - Account number
 * @returns {Promise<Object|null>}
 */
async function getAccountByNumber(accountNumber) {
    const database = await getDB();
    return new Promise((resolve, reject) => {
        const transaction = database.transaction(['accounts'], 'readonly');
        const store = transaction.objectStore('accounts');
        const index = store.index('accountNumber');
        const request = index.get(accountNumber);
        
        request.onsuccess = () => resolve(request.result || null);
        request.onerror = () => reject(new Error('Failed to get account'));
    });
}

/**
 * Get account by ID
 * @param {number} id - Account ID
 * @returns {Promise<Object|null>}
 */
async function getAccountById(id) {
    const database = await getDB();
    return new Promise((resolve, reject) => {
        const transaction = database.transaction(['accounts'], 'readonly');
        const store = transaction.objectStore('accounts');
        const request = store.get(id);
        
        request.onsuccess = () => resolve(request.result || null);
        request.onerror = () => reject(new Error('Failed to get account'));
    });
}

/**
 * Update account balance
 * @param {number} accountId - Account ID
 * @param {number} newBalance - New balance
 * @returns {Promise<void>}
 */
async function updateAccountBalance(accountId, newBalance) {
    const database = await getDB();
    return new Promise((resolve, reject) => {
        const transaction = database.transaction(['accounts'], 'readwrite');
        const store = transaction.objectStore('accounts');
        const getRequest = store.get(accountId);
        
        getRequest.onsuccess = () => {
            const account = getRequest.result;
            if (!account) {
                reject(new Error('Account not found'));
                return;
            }
            
            account.balance = newBalance;
            const updateRequest = store.put(account);
            
            updateRequest.onsuccess = () => resolve();
            updateRequest.onerror = () => reject(new Error('Failed to update balance'));
        };
        
        getRequest.onerror = () => reject(new Error('Failed to get account'));
    });
}

// ==================== TRANSACTION OPERATIONS ====================

/**
 * Add a new transaction
 * @param {Object} transaction - Transaction data
 * @returns {Promise<number>} - Transaction ID
 */
async function addTransaction(transactionData) {
    const database = await getDB();
    return new Promise((resolve, reject) => {
        const dbTransaction = database.transaction(['transactions'], 'readwrite');
        const store = dbTransaction.objectStore('transactions');
        
        const data = {
            ...transactionData,
            date: new Date().toISOString()
        };
        
        const request = store.add(data);
        
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(new Error('Failed to add transaction'));
    });
}

/**
 * Get transactions for an account
 * @param {number} accountId - Account ID
 * @param {number} limit - Maximum number of transactions
 * @returns {Promise<Array>}
 */
async function getTransactionsByAccount(accountId, limit = 50) {
    const database = await getDB();
    return new Promise((resolve, reject) => {
        const transaction = database.transaction(['transactions'], 'readonly');
        const store = transaction.objectStore('transactions');
        const request = store.getAll();
        
        request.onsuccess = () => {
            const allTransactions = request.result || [];
            const filtered = allTransactions
                .filter(t => t.fromAccountId === accountId || t.toAccountId === accountId)
                .sort((a, b) => new Date(b.date) - new Date(a.date))
                .slice(0, limit);
            resolve(filtered);
        };
        
        request.onerror = () => reject(new Error('Failed to get transactions'));
    });
}

/**
 * Get all transactions for a customer (across all accounts)
 * @param {number} customerId - Customer ID
 * @param {number} limit - Maximum number of transactions
 * @returns {Promise<Array>}
 */
async function getTransactionsByCustomer(customerId, limit = 50) {
    const accounts = await getAccountsByCustomer(customerId);
    const accountIds = accounts.map(a => a.id);
    
    const database = await getDB();
    return new Promise((resolve, reject) => {
        const transaction = database.transaction(['transactions'], 'readonly');
        const store = transaction.objectStore('transactions');
        const request = store.getAll();
        
        request.onsuccess = () => {
            const allTransactions = request.result || [];
            const filtered = allTransactions
                .filter(t => accountIds.includes(t.fromAccountId) || accountIds.includes(t.toAccountId))
                .sort((a, b) => new Date(b.date) - new Date(a.date))
                .slice(0, limit);
            resolve(filtered);
        };
        
        request.onerror = () => reject(new Error('Failed to get transactions'));
    });
}

// Export functions for use in other modules
window.BankDB = {
    initDB,
    getDB,
    // Customer operations
    addCustomer,
    getCustomer,
    getCustomerByEmail,
    // Account operations
    addAccount,
    getAccountsByCustomer,
    getAccountByNumber,
    getAccountById,
    updateAccountBalance,
    // Transaction operations
    addTransaction,
    getTransactionsByAccount,
    getTransactionsByCustomer
};
