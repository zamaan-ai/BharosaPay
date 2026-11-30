import api from './api.js';

export async function fetchOrders() {
  const res = await api.get('/v1/orders');
  return res.data?.data || { orders: [], stats: {} };
}

export async function fetchOrderById(orderId) {
  const res = await api.get(`/v1/orders/${orderId}`);
  return res.data?.data?.order;
}

export async function fetchEscrowStats() {
  const res = await api.get('/v1/orders/stats');
  return res.data?.data?.stats;
}

export async function createOrder(data) {
  const res = await api.post('/v1/orders', data);
  return res.data?.data?.order;
}

export async function lockEscrow(orderId, paymentData = {}) {
  const res = await api.post(`/v1/orders/${orderId}/lock-escrow`, paymentData);
  return res.data?.data?.order;
}

export async function markPickup(orderId, courierData = {}) {
  const res = await api.post(`/v1/orders/${orderId}/pickup`, courierData);
  return res.data?.data?.order;
}

export async function markOutForDelivery(orderId) {
  const res = await api.post(`/v1/orders/${orderId}/out-for-delivery`);
  return res.data?.data?.order;
}

export async function verifyHandover(orderId, code) {
  const res = await api.post(`/v1/orders/${orderId}/verify-handover`, { code });
  return res.data?.data?.order;
}

export async function rejectAtDoor(orderId, reason) {
  const res = await api.post(`/v1/orders/${orderId}/reject-door`, { reason });
  return res.data?.data?.order;
}

export async function raiseDispute(orderId, reason) {
  const res = await api.post(`/v1/orders/${orderId}/dispute`, { reason });
  return res.data?.data?.order;
}

export async function fetchWhatsAppLogs() {
  const res = await api.get('/v1/orders/whatsapp-logs');
  return res.data?.data?.logs || [];
}

export async function sendTestWhatsApp(phone, message) {
  const res = await api.post('/v1/orders/test-whatsapp', { phone, message });
  return res.data?.data?.result;
}
