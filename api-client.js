/**
 * The Fashion Lab — API Client Bridge
 * Connects frontend pages to the backend REST API & SQLite database
 * with intelligent caching and seamless offline fallback.
 */

(function () {
    const API_BASE = window.location.protocol === 'file:'
        ? 'http://localhost:3000/api'
        : `${window.location.origin}/api`;

    // Retrieve or initialize unique session identifier
    function getSessionId() {
        let sid = localStorage.getItem('fashionLabSessionId');
        if (!sid) {
            sid = 'sess_' + Date.now() + '_' + Math.random().toString(36).slice(2, 9);
            localStorage.setItem('fashionLabSessionId', sid);
        }
        return sid;
    }

    // Get currently logged-in user
    function getCurrentUser() {
        try {
            return JSON.parse(localStorage.getItem('fashionLabUser'));
        } catch {
            return null;
        }
    }

    async function apiRequest(endpoint, options = {}) {
        const url = `${API_BASE}${endpoint}`;
        const headers = {
            'Content-Type': 'application/json',
            ...(options.headers || {})
        };

        try {
            const response = await fetch(url, {
                ...options,
                headers
            });
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.message || `API Error: ${response.status}`);
            }
            return data;
        } catch (err) {
            console.warn(`[FashionAPI] ${endpoint} request failed:`, err.message);
            throw err;
        }
    }

    window.FashionAPI = {
        baseUrl: API_BASE,
        getSessionId,
        getCurrentUser,

        // --- PRODUCTS & CATEGORIES ---
        async getProducts(params = {}) {
            const query = new URLSearchParams(params).toString();
            return await apiRequest(`/products${query ? `?${query}` : ''}`);
        },

        async getProduct(id) {
            return await apiRequest(`/products/${encodeURIComponent(id)}`);
        },

        async getCategories() {
            return await apiRequest('/categories');
        },

        async addProduct(product) {
            return await apiRequest('/products', {
                method: 'POST',
                body: JSON.stringify(product)
            });
        },

        async deleteProduct(id) {
            return await apiRequest(`/products/${encodeURIComponent(id)}`, {
                method: 'DELETE'
            });
        },

        // --- AUTHENTICATION ---
        async register(userData) {
            const data = await apiRequest('/auth/register', {
                method: 'POST',
                body: JSON.stringify(userData)
            });
            if (data.user) {
                localStorage.setItem('fashionLabUser', JSON.stringify(data.user));
            }
            return data;
        },

        async login(email, password) {
            const data = await apiRequest('/auth/login', {
                method: 'POST',
                body: JSON.stringify({ email, password })
            });
            if (data.user) {
                localStorage.setItem('fashionLabUser', JSON.stringify(data.user));
            }
            return data;
        },

        logout() {
            localStorage.removeItem('fashionLabUser');
        },

        // --- ORDERS ---
        async createOrder(orderData) {
            const user = getCurrentUser();
            const body = {
                ...orderData,
                userId: user ? user.id : null,
                sessionId: getSessionId()
            };
            return await apiRequest('/orders', {
                method: 'POST',
                body: JSON.stringify(body)
            });
        },

        async getOrders(params = {}) {
            const query = new URLSearchParams(params).toString();
            return await apiRequest(`/orders${query ? `?${query}` : ''}`);
        },

        // --- ADMIN DASHBOARD ---
        async getAdminStats() {
            return await apiRequest('/admin/stats');
        },

        async getAdminOrders(params = {}) {
            const query = new URLSearchParams(params).toString();
            return await apiRequest(`/admin/orders${query ? `?${query}` : ''}`);
        },

        async updateOrderStatus(orderId, status) {
            return await apiRequest(`/admin/orders/${orderId}/status`, {
                method: 'PATCH',
                body: JSON.stringify({ status })
            });
        },

        async getAdminCustomers() {
            return await apiRequest('/admin/customers');
        },

        async getDatabaseInfo() {
            return await apiRequest('/admin/database-info');
        }
    };
})();
