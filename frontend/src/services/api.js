const API_BASE = '/api';

export const getAuthToken = () => localStorage.getItem('rw_token');
export const setAuthToken = (token) => localStorage.setItem('rw_token', token);
export const removeAuthToken = () => localStorage.removeItem('rw_token');

export const getStoredUser = () => {
  const user = localStorage.getItem('rw_user');
  try {
    return user ? JSON.parse(user) : null;
  } catch (e) {
    return null;
  }
};
export const setStoredUser = (user) => localStorage.setItem('rw_user', JSON.stringify(user));
export const removeStoredUser = () => localStorage.removeItem('rw_user');

async function request(endpoint, options = {}) {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    ...options,
    headers,
  };

  const response = await fetch(`${API_BASE}${endpoint}`, config);

  if (response.status === 401) {
    // If unauthorized, clean stored session
    removeAuthToken();
    removeStoredUser();
  }

  const contentType = response.headers.get('content-type');
  let data;
  if (contentType && contentType.includes('application/json')) {
    data = await response.json();
  } else if (contentType && contentType.includes('text/csv')) {
    data = await response.blob();
    return data;
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    const errorMsg = data?.detail || data?.message || 'An unexpected error occurred.';
    throw new Error(typeof errorMsg === 'string' ? errorMsg : JSON.stringify(errorMsg));
  }

  return data;
}

export const api = {
  // Auth
  register: (userData) => request('/auth/register', { method: 'POST', body: JSON.stringify(userData) }),
  login: (credentials) => request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  getProfile: () => request('/auth/me'),
  updateProfile: (profileData) => request('/auth/profile', { method: 'PUT', body: JSON.stringify(profileData) }),
  changePassword: (passwords) => request('/auth/change-password', { method: 'PUT', body: JSON.stringify(passwords) }),

  // Vehicles
  getVehicles: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        query.append(key, val);
      }
    });
    const qStr = query.toString();
    return request(`/vehicles/${qStr ? `?${qStr}` : ''}`);
  },
  getVehicleById: (id) => request(`/vehicles/${id}`),
  getCategoriesSummary: () => request('/vehicles/categories/summary'),

  // Bookings
  getQuote: (quoteData) => request('/bookings/quote', { method: 'POST', body: JSON.stringify(quoteData) }),
  checkAvailability: (checkData) => request('/bookings/check-availability', { method: 'POST', body: JSON.stringify(checkData) }),
  createBooking: (bookingData) => request('/bookings/', { method: 'POST', body: JSON.stringify(bookingData) }),
  getMyBookings: (status = '') => request(`/bookings/my-bookings${status ? `?status=${status}` : ''}`),
  getBookingById: (id) => request(`/bookings/${id}`),
  cancelBooking: (id) => request(`/bookings/${id}/cancel`, { method: 'POST' }),

  // Payments
  checkoutPayment: (paymentData) => request('/payments/checkout', { method: 'POST', body: JSON.stringify(paymentData) }),
  getReceipt: (bookingId) => request(`/payments/receipt/${bookingId}`),

  // Admin Fleet & Management
  adminCreateVehicle: (vehicleData) => request('/admin/vehicles', { method: 'POST', body: JSON.stringify(vehicleData) }),
  adminUpdateVehicle: (id, vehicleData) => request(`/admin/vehicles/${id}`, { method: 'PUT', body: JSON.stringify(vehicleData) }),
  adminSetVehicleStatus: (id, status) => request(`/admin/vehicles/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  adminDeleteVehicle: (id) => request(`/admin/vehicles/${id}`, { method: 'DELETE' }),

  adminGetBookings: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val) query.append(key, val);
    });
    const qStr = query.toString();
    return request(`/admin/bookings${qStr ? `?${qStr}` : ''}`);
  },
  adminUpdateBookingStatus: (id, status) => request(`/admin/bookings/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),

  adminGetCustomers: (search = '') => request(`/admin/customers${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  adminToggleCustomerStatus: (id) => request(`/admin/customers/${id}/status`, { method: 'PATCH' }),

  adminGetMaintenance: (status = '') => request(`/admin/maintenance${status ? `?status_filter=${status}` : ''}`),
  adminCreateMaintenance: (data, setVehicleMaintenance = true) => 
    request(`/admin/maintenance?set_vehicle_maintenance=${setVehicleMaintenance}`, { method: 'POST', body: JSON.stringify(data) }),
  adminUpdateMaintenance: (id, data) => request(`/admin/maintenance/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),

  adminGetDashboard: () => request('/admin/analytics/dashboard'),
  adminExportCsv: async (reportType) => {
    const token = getAuthToken();
    const res = await fetch(`${API_BASE}/admin/analytics/export/csv?report_type=${reportType}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    if (!res.ok) throw new Error('Failed to export CSV report');
    return await res.blob();
  },
};
