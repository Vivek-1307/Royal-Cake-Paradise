const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5001/api";

function getAuthHeaders() {
    const token = localStorage.getItem('adminToken');
    return {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    };
}

export async function fetchProducts() {
    const res = await fetch(`${API_BASE}/products`);
    if (!res.ok) throw new Error("Failed to fetch products");
    return res.json();
}

export async function fetchProductById(id: string) {
    const res = await fetch(`${API_BASE}/products/${id}`);
    if (!res.ok) throw new Error("Failed to fetch product");
    return res.json();
}

export async function addProduct(productData: any) {
    const res = await fetch(`${API_BASE}/products`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(productData)
    });
    if (!res.ok) throw new Error("Failed to add product");
    return res.json();
}

export async function updateProduct(id: string, productData: any) {
    const res = await fetch(`${API_BASE}/products/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(productData)
    });
    if (!res.ok) throw new Error("Failed to update product");
    return res.json();
}

export async function deleteProduct(id: string) {
    const res = await fetch(`${API_BASE}/products/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error("Failed to delete product");
    return res.json();
}

export async function createOrder(orderData: any) {
    const res = await fetch(`${API_BASE}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
    });
    if (!res.ok) throw new Error("Failed to create order");
    return res.json();
}

export async function fetchAdminOrders() {
    const res = await fetch(`${API_BASE}/admin/orders`, { headers: getAuthHeaders() });
    if (!res.ok) throw new Error("Failed to fetch admin orders");
    return res.json();
}

export async function updateOrderStatus(id: string, status: string) {
    const res = await fetch(`${API_BASE}/orders/${id}/status`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({ status })
    });
    if (!res.ok) throw new Error("Failed to update order status");
    return res.json();
}

export async function fetchAdminStats() {
    const res = await fetch(`${API_BASE}/admin/stats`, { headers: getAuthHeaders() });
    if (!res.ok) throw new Error("Failed to fetch admin stats");
    return res.json();
}

export async function fetchAdminUsers() {
    const res = await fetch(`${API_BASE}/admin/users`, { headers: getAuthHeaders() });
    if (!res.ok) throw new Error("Failed to fetch admin users");
    return res.json();
}

export async function deleteAdminUser(id: string) {
    const res = await fetch(`${API_BASE}/admin/users/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error("Failed to delete user");
    return res.json();
}

export async function adminLogin(credentials: any) {
    const res = await fetch(`${API_BASE}/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            username: credentials.username || credentials.email,
            password: credentials.password
        })
    });

    if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || "Login fail");
    }

    const data = await res.json();
    if (data.token) {
        localStorage.setItem('adminToken', data.token);
    }
    return data;
}

export async function adminLogout() {
    try {
        await fetch(`${API_BASE}/admin/logout`, {
            method: 'POST',
            headers: getAuthHeaders()
        });
    } catch (e) {
        // ignore errors on logout
    }
    localStorage.removeItem('adminToken');
}

export async function verifyAdminSession() {
    const res = await fetch(`${API_BASE}/admin/verify`, { headers: getAuthHeaders() });
    if (!res.ok) return false;
    return res.json();
}

export async function updateAdminProfile(data: any) {
    const res = await fetch(`${API_BASE}/admin/update-profile`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify(data)
    });
    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to update profile");
    }
    return res.json();
}

// REVIEWS
export async function fetchReviews(productId?: string) {
    const url = productId ? `${API_BASE}/reviews?product_id=${productId}` : `${API_BASE}/reviews`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("Failed to fetch reviews");
    return res.json();
}

export async function createReview(reviewData: any) {
    const res = await fetch(`${API_BASE}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reviewData)
    });
    if (!res.ok) throw new Error("Failed to submit review");
    return res.json();
}

export async function fetchAdminReviews() {
    const res = await fetch(`${API_BASE}/admin/reviews`, { headers: getAuthHeaders() });
    if (!res.ok) throw new Error("Failed to fetch admin reviews");
    return res.json();
}

export async function approveReview(id: string) {
    const res = await fetch(`${API_BASE}/admin/reviews/${id}/approve`, {
        method: 'PATCH',
        headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error("Failed to approve review");
    return res.json();
}

export async function deleteReview(id: string) {
    const res = await fetch(`${API_BASE}/admin/reviews/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error("Failed to delete review");
    return res.json();
}

export async function deleteOrder(id: string) {
    const res = await fetch(`${API_BASE}/orders/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error("Failed to delete order");
    return res.json();
}

export async function fetchAdminCustomers() {
    const res = await fetch(`${API_BASE}/admin/customers`, { headers: getAuthHeaders() });
    if (!res.ok) throw new Error("Failed to fetch customers");
    return res.json();
}

export async function fetchAdminCoupons() {
    const res = await fetch(`${API_BASE}/admin/coupons`, { headers: getAuthHeaders() });
    if (!res.ok) throw new Error("Failed to fetch coupons");
    return res.json();
}

export async function createCoupon(couponData: any) {
    const res = await fetch(`${API_BASE}/admin/coupons`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(couponData)
    });
    if (!res.ok) throw new Error("Failed to create coupon");
    return res.json();
}

export async function updateCouponStatus(id: string, data: any) {
    const res = await fetch(`${API_BASE}/admin/coupons/${id}`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error("Failed to update coupon status");
    return res.json();
}

export async function deleteCoupon(id: string) {
    const res = await fetch(`${API_BASE}/admin/coupons/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error("Failed to delete coupon");
    return res.json();
}



