import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Bus, 
  Route, 
  Users, 
  Activity, 
  TrendingUp, 
  AlertTriangle,
  Clock,
  MapPin 
} from 'lucide-react';
import ApiService from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatTime, getBusStatusColor, getBusStatusText } from '../../utils/helpers';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalBuses: 0,
    activeBuses: 0,
    totalRoutes: 0,
    totalUsers: 0
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [buses, setBuses] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [busesRes, routesRes, locationsRes] = await Promise.all([
        ApiService.getBuses(),
        ApiService.getRoutes(),
        ApiService.getAllBusLocations()
      ]);

      const busesData = busesRes.data;
      const routesData = routesRes.data;
      const locationsData = locationsRes.data;

      setBuses(busesData);
      setRoutes(routesData);

      // Calculate stats
      const activeBusesCount = locationsData.length;
      setStats({
        totalBuses: busesData.length,
        activeBuses: activeBusesCount,
        totalRoutes: routesData.length,
        totalUsers: 150 // This would come from a users API
      });

      // Generate recent activity (simplified)
      const activity = locationsData.slice(0, 5).map(location => ({
        id: location._id,
        type: 'bus_update',
        message: `${location.busId.busNumber} updated location`,
        timestamp: location.lastUpdated,
        status: location.busId.status
      }));
      setRecentActivity(activity);

    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading admin dashboard..." />;
  }

  const statCards = [
    {
      title: 'Total Buses',
      value: stats.totalBuses,
      icon: Bus,
      color: 'bg-blue-500',
      textColor: 'text-blue-600'
    },
    {
      title: 'Active Buses',
      value: stats.activeBuses,
      icon: Activity,
      color: 'bg-green-500',
      textColor: 'text-green-600'
    },
    {
      title: 'Routes',
      value: stats.totalRoutes,
      icon: Route,
      color: 'bg-purple-500',
      textColor: 'text-purple-600'
    },
    {
      title: 'Users',
      value: stats.totalUsers,
      icon: Users,
      color: 'bg-orange-500',
      textColor: 'text-orange-600'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="mt-2 text-gray-600">
            Manage your public transport system
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statCards.map((stat, index) => (
            <div key={index} className="card">
              <div className="flex items-center">
                <div className={`p-3 rounded-lg ${stat.color}`}>
                  <stat.icon className="h-6 w-6 text-white" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                  <p className={`text-2xl font-semibold ${stat.textColor}`}>
                    {stat.value}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Quick Actions */}
          <div className="lg:col-span-1">
            <div className="card">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <Link
                  to="/admin/buses"
                  className="w-full btn-primary flex items-center justify-center space-x-2"
                >
                  <Bus className="h-4 w-4" />
                  <span>Manage Buses</span>
                </Link>
                <Link
                  to="/admin/routes"
                  className="w-full btn-secondary flex items-center justify-center space-x-2"
                >
                  <Route className="h-4 w-4" />
                  <span>Manage Routes</span>
                </Link>
                <Link
                  to="/tracker"
                  className="w-full btn-secondary flex items-center justify-center space-x-2"
                >
                  <MapPin className="h-4 w-4" />
                  <span>View Live Tracker</span>
                </Link>
              </div>
            </div>

            {/* System Health */}
            <div className="card mt-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">System Health</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Active Buses</span>
                  <span className="text-sm font-medium text-green-600">
                    {Math.round((stats.activeBuses / stats.totalBuses) * 100)}%
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Route Coverage</span>
                  <span className="text-sm font-medium text-blue-600">100%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">System Status</span>
                  <span className="text-sm font-medium text-green-600">Operational</span>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Activity & Bus Status */}
          <div className="lg:col-span-2 space-y-6">
            {/* Recent Activity */}
            <div className="card">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Activity</h3>
              <div className="space-y-3">
                {recentActivity.length > 0 ? (
                  recentActivity.map((activity) => (
                    <div key={activity.id} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                      <Activity className="h-5 w-5 text-blue-500 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-sm text-gray-900">{activity.message}</p>
                        <p className="text-xs text-gray-500">
                          {formatTime(activity.timestamp)}
                        </p>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded ${getBusStatusColor(activity.status)} bg-current bg-opacity-10`}>
                        {getBusStatusText(activity.status)}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-sm">No recent activity</p>
                )}
              </div>
            </div>

            {/* Active Buses Overview */}
            <div className="card">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Bus Fleet Status</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Bus Number
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Route
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Capacity
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {buses.slice(0, 6).map((bus) => (
                      <tr key={bus._id}>
                        <td className="px-4 py-2 whitespace-nowrap text-sm font-medium text-gray-900">
                          {bus.busNumber}
                        </td>
                        <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">
                          {bus.routeId.routeNumber}
                        </td>
                        <td className="px-4 py-2 whitespace-nowrap">
                          <span className={`text-xs px-2 py-1 rounded ${getBusStatusColor(bus.status)} bg-current bg-opacity-10`}>
                            {getBusStatusText(bus.status)}
                          </span>
                        </td>
                        <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">
                          {bus.currentCapacity}/{bus.capacity}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {buses.length > 6 && (
                <div className="mt-4 text-center">
                  <Link to="/admin/buses" className="text-sm text-primary-600 hover:text-primary-700">
                    View all buses →
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;