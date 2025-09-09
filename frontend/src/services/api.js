import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || '/api';

class ApiService {
  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      timeout: 10000, // 10s timeout for low bandwidth
    });

    // Response interceptor for error handling
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          // Token expired or invalid
          localStorage.removeItem('token');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // Routes API
  async getRoutes() {
    const response = await this.api.get('/routes');
    return response.data;
  }

  async getRoute(id) {
    const response = await this.api.get(`/routes/${id}`);
    return response.data;
  }

  async createRoute(routeData) {
    const response = await this.api.post('/routes', routeData);
    return response.data;
  }

  async updateRoute(id, routeData) {
    const response = await this.api.put(`/routes/${id}`, routeData);
    return response.data;
  }

  async deleteRoute(id) {
    const response = await this.api.delete(`/routes/${id}`);
    return response.data;
  }

  // Buses API
  async getBuses() {
    const response = await this.api.get('/buses');
    return response.data;
  }

  async getBus(id) {
    const response = await this.api.get(`/buses/${id}`);
    return response.data;
  }

  async getBusesByRoute(routeId) {
    const response = await this.api.get(`/buses/route/${routeId}`);
    return response.data;
  }

  async createBus(busData) {
    const response = await this.api.post('/buses', busData);
    return response.data;
  }

  async updateBus(id, busData) {
    const response = await this.api.put(`/buses/${id}`, busData);
    return response.data;
  }

  // Tracking API
  async getAllBusLocations() {
    const response = await this.api.get('/tracking/buses');
    return response.data;
  }

  async getBusLocation(busId) {
    const response = await this.api.get(`/tracking/bus/${busId}`);
    return response.data;
  }

  async updateBusLocation(busId, locationData) {
    const response = await this.api.post(`/tracking/bus/${busId}/location`, locationData);
    return response.data;
  }

  async getRouteETA(routeId, stopIndex) {
    const response = await this.api.get(`/tracking/eta/${routeId}/${stopIndex}`);
    return response.data;
  }
}

export default new ApiService();