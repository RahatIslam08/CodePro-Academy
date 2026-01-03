import { io } from 'socket.io-client';

// Get backend URL from environment or use default
const getBackendUrl = () => {
  if (process.env.REACT_APP_API_URL) {
    // Extract base URL from API URL (remove /api if present)
    return process.env.REACT_APP_API_URL.replace('/api', '');
  }
  const backendPort = process.env.REACT_APP_BACKEND_PORT || '8080';
  return `http://localhost:${backendPort}`;
};

let socket = null;

// Initialize socket connection
export const initializeSocket = () => {
  if (socket?.connected) {
    return socket;
  }

  const token = localStorage.getItem('token');
  
  if (!token) {
    console.warn('No token found. Socket connection will fail authentication.');
    return null;
  }

  const backendUrl = getBackendUrl();

  socket = io(backendUrl, {
    auth: {
      token: token
    },
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionAttempts: 5
  });

  socket.on('connect', () => {
    console.log('✅ Socket connected:', socket.id);
  });

  socket.on('disconnect', (reason) => {
    console.log('❌ Socket disconnected:', reason);
  });

  socket.on('connect_error', (error) => {
    console.error('Socket connection error:', error.message);
  });

  return socket;
};

// Get current socket instance
export const getSocket = () => {
  if (!socket || !socket.connected) {
    return initializeSocket();
  }
  return socket;
};

// Disconnect socket
export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

// Reconnect socket (useful when token changes)
export const reconnectSocket = () => {
  disconnectSocket();
  return initializeSocket();
};

export default {
  initializeSocket,
  getSocket,
  disconnectSocket,
  reconnectSocket
};

