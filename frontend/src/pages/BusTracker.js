import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import { Search, Filter, RefreshCw, Clock, MapPin } from 'lucide-react';
import ApiService from '../services/api';
import SocketService from '../services/socket';
import { formatETA, getBusStatusColor, getBusStatusText } from '../utils/helpers';
import { saveToLocalStorage, getFromLocalStorage, isOnline } from '../utils/helpers';
import toast from 'react-hot-toast';
import L from 'leaflet';

// Fix for default markers in React-Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const BusTracker = () => {
  const [routes, setRoutes] = useState([]);
  const [buses, setBuses] = useState([]);
  const [busLocations, setBusLocations] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  const center = [20.0063, 73.7904]; // Nashik coordinates

  useEffect(() => {
    initializeData();
    setupRealTimeUpdates();

    return () => {
      SocketService.offLocationUpdate();
      SocketService.disconnect();
    };
  }, []);

  const initializeData = async () => {
    try {
      setLoading(true);

      if (isOnline()) {
        // Fetch fresh data from API
        const [routesRes, busesRes, locationsRes] = await Promise.all([
          ApiService.getRoutes(),
          ApiService.getBuses(),
          ApiService.getAllBusLocations()
        ]);

        setRoutes(routesRes.data);
        setBuses(busesRes.data);
        setBusLocations(locationsRes.data);
        setLastUpdated(new Date());

        // Cache data for offline use
        saveToLocalStorage('routes', routesRes.data);
        saveToLocalStorage('buses', busesRes.data);
        saveToLocalStorage('busLocations', locationsRes.data);
      } else {
        // Use cached data when offline
        const cachedRoutes = getFromLocalStorage('routes') || [];
        const cachedBuses = getFromLocalStorage('buses') || [];
        const cachedLocations = getFromLocalStorage('busLocations') || [];

        setRoutes(cachedRoutes);
        setBuses(cachedBuses);
        setBusLocations(cachedLocations);
        
        if (cachedRoutes.length === 0) {
          toast.error('No offline data available. Please connect to internet.');
        }
      }
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Failed to load bus data');
    } finally {
      setLoading(false);
    }
  };

  const setupRealTimeUpdates = () => {
    if (isOnline()) {
      SocketService.connect();
      
      SocketService.onLocationUpdate((data) => {
        setBusLocations(prev => {
          const updated = prev.map(location => 
            location.busId._id === data.busId 
              ? { ...location, coordinates: data.coordinates, lastUpdated: new Date() }
              : location
          );
          
          // If bus not found in current locations, add it
          if (!updated.find(l => l.busId._id === data.busId)) {
            // Find the bus details
            const bus = buses.find(b => b._id === data.busId);
            if (bus) {
              updated.push({
                busId: bus,
                coordinates: data.coordinates,
                lastUpdated: new Date()
              });
            }
          }
          
          setLastUpdated(new Date());
          return updated;
        });
      });
    }
  };

  const refreshData = async () => {
    if (!isOnline()) {
      toast.error('Cannot refresh while offline');
      return;
    }
    
    await initializeData();
    toast.success('Data refreshed');
  };

  const filteredRoutes = routes.filter(route =>
    route.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    route.routeNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getVisibleBuses = () => {
    if (selectedRoute === 'all') {
      return busLocations;
    }
    return busLocations.filter(location => location.busId.routeId._id === selectedRoute);
  };

  const getRoutePolyline = (routeId) => {
    const route = routes.find(r => r._id === routeId);
    if (!route) return [];
    return route.stops.map(stop => [stop.coordinates.lat, stop.coordinates.lng]);
  };

  const createBusIcon = (bus, location) => {
    const isRunning = bus.status === 'running';
    const color = isRunning ? '#10b981' : '#f59e0b';
    
    return L.divIcon({
      className: 'custom-bus-icon',
      html: `
        <div style="
          background-color: ${color};
          width: 20px;
          height: 20px;
          border-radius: 50%;
          border: 2px solid white;
          box-shadow: 0 2px 4px rgba(0,0,0,0.3);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 10px;
          font-weight: bold;
          color: white;
        ">
          🚌
        </div>
      `,
      iconSize: [24, 24],
      iconAnchor: [12, 12]
    });
  };

  if (loading) {
    return (
      <div className="container-mobile py-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <RefreshCw className="h-8 w-8 animate-spin text-primary-600 mx-auto mb-4" />
            <p className="text-gray-600">Loading bus tracker...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="container-mobile py-4">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold text-gray-900">Live Bus Tracker</h1>
            <button
              onClick={refreshData}
              disabled={!isOnline()}
              className="btn-secondary flex items-center space-x-2 text-sm"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Refresh</span>
            </button>
          </div>

          {/* Search and Filter */}
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search routes or bus numbers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10"
              />
            </div>

            <select
              value={selectedRoute}
              onChange={(e) => setSelectedRoute(e.target.value)}
              className="input-field"
            >
              <option value="all">All Routes</option>
              {routes.map(route => (
                <option key={route._id} value={route._id}>
                  {route.routeNumber} - {route.name}
                </option>
              ))}
            </select>
          </div>

          {lastUpdated && (
            <div className="mt-2 text-xs text-gray-500 flex items-center">
              <Clock className="h-3 w-3 mr-1" />
              Last updated: {lastUpdated.toLocaleTimeString()}
            </div>
          )}
        </div>
      </div>

      {/* Map */}
      <div className="container-mobile py-4">
        <div className="card mb-4 p-0">
          <MapContainer
            center={center}
            zoom={12}
            style={{ height: '400px', width: '100%' }}
            className="rounded-lg"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {/* Route polylines */}
            {selectedRoute !== 'all' && (
              <Polyline
                positions={getRoutePolyline(selectedRoute)}
                color="#3b82f6"
                weight={3}
                opacity={0.7}
              />
            )}

            {/* Bus markers */}
            {getVisibleBuses().map((location) => (
              <Marker
                key={location.busId._id}
                position={[location.coordinates.lat, location.coordinates.lng]}
                icon={createBusIcon(location.busId, location)}
              >
                <Popup>
                  <div className="p-2">
                    <div className="font-semibold">{location.busId.busNumber}</div>
                    <div className="text-sm text-gray-600">
                      Route: {location.busId.routeId.routeNumber}
                    </div>
                    <div className={`text-sm ${getBusStatusColor(location.busId.status)}`}>
                      Status: {getBusStatusText(location.busId.status)}
                    </div>
                    <div className="text-sm text-gray-600">
                      Speed: {location.speed || 0} km/h
                    </div>
                    {location.estimatedArrival && (
                      <div className="text-sm text-gray-600">
                        ETA: {formatETA(location.estimatedArrival)}
                      </div>
                    )}
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>

        {/* Route List */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">Available Routes</h2>
          
          {filteredRoutes.length === 0 ? (
            <div className="card text-center py-8">
              <p className="text-gray-500">No routes found matching your search.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredRoutes.map((route) => {
                const routeBuses = busLocations.filter(
                  location => location.busId.routeId._id === route._id
                );
                
                return (
                  <div key={route._id} className="card">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <span className="bg-primary-100 text-primary-800 text-xs font-medium px-2 py-1 rounded">
                            {route.routeNumber}
                          </span>
                          <span className="text-sm font-medium text-gray-900">
                            {route.name}
                          </span>
                        </div>
                        
                        <div className="text-sm text-gray-600 mb-2">
                          {route.stops[0]?.name} → {route.stops[route.stops.length - 1]?.name}
                        </div>
                        
                        <div className="flex items-center space-x-4 text-xs text-gray-500">
                          <span className="flex items-center">
                            <MapPin className="h-3 w-3 mr-1" />
                            {route.stops.length} stops
                          </span>
                          <span>₹{route.fare}</span>
                          <span>{route.estimatedDuration} min</span>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <div className="text-sm font-medium text-gray-900">
                          {routeBuses.length} bus{routeBuses.length !== 1 ? 'es' : ''}
                        </div>
                        <div className="text-xs text-gray-500">active</div>
                      </div>
                    </div>
                    
                    {routeBuses.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-gray-100">
                        <div className="space-y-2">
                          {routeBuses.map((location) => (
                            <div
                              key={location.busId._id}
                              className="flex items-center justify-between text-sm"
                            >
                              <span className="font-medium">
                                {location.busId.busNumber}
                              </span>
                              <div className="flex items-center space-x-2">
                                <span className={getBusStatusColor(location.busId.status)}>
                                  {getBusStatusText(location.busId.status)}
                                </span>
                                {location.estimatedArrival && (
                                  <span className="text-gray-600">
                                    {formatETA(location.estimatedArrival)}
                                  </span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BusTracker;