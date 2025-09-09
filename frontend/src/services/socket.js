import io from 'socket.io-client';

class SocketService {
  constructor() {
    this.socket = null;
    this.listeners = new Map();
  }

  connect(url = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000') {
    if (!this.socket) {
      this.socket = io(url, {
        autoConnect: false,
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionAttempts: 5,
        timeout: 20000,
      });

      this.socket.on('connect', () => {
        console.log('Socket connected');
      });

      this.socket.on('disconnect', () => {
        console.log('Socket disconnected');
      });

      this.socket.on('connect_error', (error) => {
        console.error('Socket connection error:', error);
      });
    }

    this.socket.connect();
    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  joinRoute(routeId) {
    if (this.socket) {
      this.socket.emit('join-route', routeId);
    }
  }

  onLocationUpdate(callback) {
    if (this.socket) {
      this.socket.on('location-update', callback);
      this.listeners.set('location-update', callback);
    }
  }

  offLocationUpdate() {
    if (this.socket && this.listeners.has('location-update')) {
      this.socket.off('location-update', this.listeners.get('location-update'));
      this.listeners.delete('location-update');
    }
  }

  emitLocationUpdate(data) {
    if (this.socket) {
      this.socket.emit('bus-location-update', data);
    }
  }
}

export default new SocketService();