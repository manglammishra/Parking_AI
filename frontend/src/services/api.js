import axios from 'axios';

const API = axios.create({
  baseURL: '/api',
  timeout: 90000, // 90s — multi-turn agent tool loops can take time under load
});

// ─── Parking APIs ─────────────────────────────────────────
export const getAllSlots = () => API.get('/parking/slots');
export const getAvailableSlots = (vehicleType) =>
  API.get('/parking/available', { params: { vehicleType } });
export const getParkingStats = () => API.get('/parking/stats');
export const findBestSlot = (vehicleType, preference) =>
  API.get('/parking/best', { params: { vehicleType, preference } });
export const checkSlotStatus = (slotId) => API.get(`/parking/slot/${slotId}`);
export const simulateOccupancy = (slotId, status) =>
  API.post('/parking/simulate', { slotId, status });

// ─── Reservation APIs ────────────────────────────────────
export const createReservation = (slotId, userId) =>
  API.post('/reservations', { slotId, userId });
export const releaseReservation = (reservationId) =>
  API.delete(`/reservations/${reservationId}`);
export const getActiveReservations = (userId) =>
  API.get('/reservations/active', { params: { userId } });

// ─── Agent APIs ──────────────────────────────────────────
export const sendAgentMessage = (message, userId = 'user1') =>
  API.post('/agent/chat', { message, userId });
export const getAgentLogs = (limit = 50) =>
  API.get('/agent/logs', { params: { limit } });

export default API;
