import { io } from 'socket.io-client';
import { getAccessToken } from './api';

const resolveSocketUrl = () => {
  if (import.meta.env.VITE_SOCKET_URL) {
    return import.meta.env.VITE_SOCKET_URL;
  }
  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL.replace(/\/api\/?$/, '');
  }
  return 'https://securebank-7hv8.onrender.com';
};

const socketURL = resolveSocketUrl();

let socket = null;

export const initializeSocket = (onNotificationReceived) => {
  const token = getAccessToken();
  if (!token) return null;

  if (socket && socket.connected) {
    return socket;
  }

  const isHostedRender = socketURL.includes('onrender.com');

  socket = io(socketURL, {
    auth: { token },
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 2000,
    transports: isHostedRender ? ['polling'] : ['polling', 'websocket'],
  });

  socket.on('connect', () => {
    // Connected to CoinCraft real-time notification gateway
  });

  socket.on('notification', (data) => {
    if (onNotificationReceived && typeof onNotificationReceived === 'function') {
      onNotificationReceived(data);
    }
  });

  socket.on('connect_error', () => {
    // Realtime connection attempt failure (fallback handled gracefully)
  });

  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const getSocket = () => socket;
