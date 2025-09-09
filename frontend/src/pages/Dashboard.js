import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Clock, Route, Bell, Star, Calendar } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import ApiService from '../services/api';
import { formatTime, formatETA } from '../utils/helpers';
import LoadingSpinner from '../components/common/LoadingSpinner';

const Dashboard = () => {
  const { user } = useAuth();
  const [routes, setRoutes] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const routesRes = await ApiService.getRoutes();
      setRoutes(routesRes.data.slice(0, 4)); // Show first 4 routes

      // Mock recent activity
      setRecentActivity([
        {
          id: 1,
          type: 'route_search',
          message: 'Searched for Route R001',
          timestamp: new Date(Date.now() - 30 * 60000)
        },
        {
          id: 2,
          type: 'eta_check',
          message: 'Checked ETA for Railway Station',
          timestamp: new Date(Date.now() - 2 * 60 * 60000)
        }
      ]);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading dashboard..." />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, {user?.name?.split(' ')[0]}!
          </h1>
          <p className="mt-2 text-gray-600">
            Track buses, check routes, and plan your journey
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="card text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-100 text-blue-600 rounded-lg mb-4">
              <Route className="h-6 w-6" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900">{routes.length}+</h3>
            <p className="text-gray-600">Available Routes</p>
          </div>
          
          <div className="card text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-green-100 text-green-600 rounded-lg mb-4">
              <MapPin className="h-6 w-6" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900">Live</h3>
            <p className="text-gray-600">Real-time Tracking</p>
          </div>
          
          <div className="card text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-purple-100 text-purple-600 rounded-lg mb-4">
              <Clock className="h-6 w-6" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900">24/7</h3>
            <p className="text-gray-600">Service Available</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Quick Actions */}
          <div className="lg:col-span-1">
            <div className="card">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <Link
                  to="/tracker"
                  className="w-full btn-primary flex items-center justify-center space-x-2"
                >
                  <MapPin className="h-4 w-4" />
                  <span>Track Buses Live</span>
                </Link>
                <button className="w-full btn-secondary flex items-center justify-center space-x-2">
                  <Bell className="h-4 w-4" />
                  <span>Set Route Alerts</span>
                </button>
                <button className="w-full btn-secondary flex items-center justify-center space-x-2">
                  <Star className="h-4 w-4" />
                  <span>Favorite Routes</span>
                </button>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="card mt-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Activity</h3>
              <div className="space-y-3">
                {recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0"></div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-900">{activity.message}</p>
                      <p className="text-xs text-gray-500">
                        {formatTime(activity.timestamp)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Popular Routes */}
          <div className="lg:col-span-2">
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Popular Routes</h3>
                <Link to="/tracker" className="text-sm text-primary-600 hover:text-primary-700">
                  View all routes
                </Link>
              </div>
              
              <div className="space-y-4">
                {routes.map((route) => (
                  <div key={route._id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <span className="bg-primary-100 text-primary-800 text-xs font-medium px-2 py-1 rounded">
                            {route.routeNumber}
                          </span>
                          <span className="font-medium text-gray-900">{route.name}</span>
                        </div>
                        
                        <p className="text-sm text-gray-600 mb-2">
                          {route.stops[0]?.name} → {route.stops[route.stops.length - 1]?.name}
                        </p>
                        
                        <div className="flex items-center space-x-4 text-xs text-gray-500">
                          <span className="flex items-center">
                            <MapPin className="h-3 w-3 mr-1" />
                            {route.stops.length} stops
                          </span>
                          <span className="flex items-center">
                            <Clock className="h-3 w-3 mr-1" />
                            {route.estimatedDuration} min
                          </span>
                          <span>₹{route.fare}</span>
                        </div>
                      </div>
                      
                      <Link
                        to={`/route/${route._id}`}
                        className="text-primary-600 hover:text-primary-700 text-sm font-medium"
                      >
                        Track Live
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;