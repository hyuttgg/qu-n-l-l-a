import { io, Socket } from 'socket.io-client';

// In production (Render), frontend is served from the same origin as backend.
// In local dev, backend runs on localhost:5000.
const API_BASE_URL =
  window.location.hostname === 'localhost'
    ? 'http://localhost:5000'
    : window.location.origin;

export const socket: Socket = io(API_BASE_URL, {
  autoConnect: true,
  reconnection: true,
  reconnectionAttempts: 10,
  reconnectionDelay: 2000,
});

export const api = {
  async login(username: string, password: string) {
    const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    return res.json();
  },

  async getUsers() {
    const res = await fetch(`${API_BASE_URL}/api/auth/users`);
    return res.json();
  },

  async getDevices() {
    const res = await fetch(`${API_BASE_URL}/api/devices`);
    return res.json();
  },

  async createQRPairSession(deviceName: string, deviceType: string) {
    const res = await fetch(`${API_BASE_URL}/api/qr/pair-session`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ deviceName, deviceType }),
    });
    return res.json();
  },

  async registerDevice(deviceData: any) {
    const res = await fetch(`${API_BASE_URL}/api/devices/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(deviceData),
    });
    return res.json();
  },

  async getHistory() {
    const res = await fetch(`${API_BASE_URL}/api/history`);
    return res.json();
  },

  async clearHistory() {
    const res = await fetch(`${API_BASE_URL}/api/history/clear`, { method: 'POST' });
    return res.json();
  },

  async getAnalytics() {
    const res = await fetch(`${API_BASE_URL}/api/analytics`);
    return res.json();
  },

  async getLogs() {
    const res = await fetch(`${API_BASE_URL}/api/logs`);
    return res.json();
  },

  async getSettings() {
    const res = await fetch(`${API_BASE_URL}/api/settings`);
    return res.json();
  },

  async updateSettings(settings: any) {
    const res = await fetch(`${API_BASE_URL}/api/settings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    });
    return res.json();
  },

  async triggerTestAlarm() {
    const res = await fetch(`${API_BASE_URL}/api/alarm/test`, { method: 'POST' });
    return res.json();
  }
};
