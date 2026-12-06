import { apiClient } from './client';

export const servicesApi = {
  async list(params) {
    const { data } = await apiClient.get('/services', { params });
    return data;
  },
  async mine() {
    const { data } = await apiClient.get('/services/mine');
    return data.services;
  },
  async create(payload) {
    const { data } = await apiClient.post('/services', payload);
    return data.service;
  },
  async remove(id) {
    await apiClient.delete(`/services/${id}`);
  },
};

export const bookingsApi = {
  async list(params) {
    const { data } = await apiClient.get('/bookings', { params });
    return data;
  },
  async create(payload) {
    const { data } = await apiClient.post('/bookings', payload);
    return data.booking;
  },
  async updateStatus(id, status, note) {
    const { data } = await apiClient.patch(`/bookings/${id}/status`, { status, note });
    return data.booking;
  },
};

export const paymentsApi = {
  async getWallet(page = 1, limit = 10) {
    const { data } = await apiClient.get('/payments/wallet', { params: { page, limit } });
    return data;
  },
  async topUp(amount) {
    const { data } = await apiClient.post('/payments/wallet/topup', { amount });
    return data;
  },
  async payBooking(bookingId, idempotencyKey) {
    const { data } = await apiClient.post(
      `/payments/bookings/${bookingId}/pay`,
      { idempotencyKey },
      { headers: { 'Idempotency-Key': idempotencyKey } }
    );
    return data;
  },
  async getReceipt(bookingId) {
    const { data } = await apiClient.get(`/payments/bookings/${bookingId}/receipt`);
    return data;
  },
};

export const reviewsApi = {
  async list(params) {
    const { data } = await apiClient.get('/reviews', { params });
    return data.reviews;
  },
  async create(bookingId, rating, comment) {
    const { data } = await apiClient.post('/reviews', {
      bookingId,
      rating,
      comment,
    });
    return data.review;
  },
};

export const providersApi = {
  async list(params) {
    const { data } = await apiClient.get('/providers', { params });
    return data;
  },
  async getMe() {
    const { data } = await apiClient.get('/providers/me');
    return data.providerProfile;
  },
  async submitApplication(formData) {
    const { data } = await apiClient.post('/providers/apply', formData, {
      headers: { 'Content-Type': undefined },
    });
    return data;
  },
  async updateAvailability(payload) {
    const { data } = await apiClient.patch('/providers/availability', payload);
    return data.providerProfile;
  },
  async verifyProvider(id, status, rejectionReason) {
    const { data } = await apiClient.patch(`/providers/${id}/verify`, {
      status,
      rejectionReason,
    });
    return data.providerProfile;
  },
};

export const notificationsApi = {
  async list(page = 1, limit = 15, unreadOnly = false) {
    const { data } = await apiClient.get('/notifications', {
      params: { page, limit, unreadOnly },
    });
    return data;
  },
  async unreadCount() {
    const { data } = await apiClient.get('/notifications/unread-count');
    return data.unreadCount;
  },
  async markRead(id) {
    const { data } = await apiClient.patch(`/notifications/${id}/read`);
    return data;
  },
  async markAllRead() {
    const { data } = await apiClient.patch('/notifications/read-all');
    return data;
  },
};

export const pollingApi = {
  async poll(since) {
    const { data } = await apiClient.get('/events/poll', {
      params: since ? { since } : undefined,
    });
    return data;
  },
};

export const trackApi = {
  async lookup(trackingNumber) {
    const { data } = await apiClient.get(`/track/${encodeURIComponent(trackingNumber)}`);
    return data.tracking;
  },
};

export const adminApi = {
  async getAnalytics(params) {
    const { data } = await apiClient.get('/admin/analytics', { params });
    return data;
  },
  async exportCsv(params) {
    const { data } = await apiClient.get('/admin/export-csv', {
      params,
      responseType: 'blob',
    });
    return data;
  },
  async getFaqs() {
    const { data } = await apiClient.get('/policies/faqs');
    return data.faqs;
  },
};

export const assistantApi = {
  async suggest(message, language) {
    const { data } = await apiClient.post('/assistant/suggest', {
      message,
      language,
    });
    return data.reply;
  },
};
