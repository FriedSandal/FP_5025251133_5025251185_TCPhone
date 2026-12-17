// Konfigurasi base URL Backend PHP (ubah sesuai URL server lokal / alwaysdata)
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  const response = await fetch(url, config);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `HTTP Error ${response.status}`);
  }
  return data;
}

export const api = {
  // Products
  getProducts: () => request('/admin/products'),
  getProductById: (id) => request(`/admin/products/${id}`),
  createProduct: (payload) =>
    request('/admin/product', { method: 'POST', body: JSON.stringify(payload) }),
  updateProduct: (id, payload) =>
    request(`/admin/product/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteProduct: (id) =>
    request(`/admin/product/${id}`, { method: 'DELETE' }),

  // Users
  register: (payload) =>
    request('/users/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    request('/users/login', { method: 'POST', body: JSON.stringify(payload) }),
};
