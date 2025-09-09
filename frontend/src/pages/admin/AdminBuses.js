import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Bus, Save, X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import ApiService from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { getBusStatusColor, getBusStatusText } from '../../utils/helpers';
import toast from 'react-hot-toast';

const AdminBuses = () => {
  const [buses, setBuses] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingBus, setEditingBus] = useState(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [busesRes, routesRes] = await Promise.all([
        ApiService.getBuses(),
        ApiService.getRoutes()
      ]);
      setBuses(busesRes.data);
      setRoutes(routesRes.data);
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data) => {
    try {
      if (editingBus) {
        await ApiService.updateBus(editingBus._id, data);
        toast.success('Bus updated successfully');
      } else {
        await ApiService.createBus(data);
        toast.success('Bus created successfully');
      }

      setIsFormOpen(false);
      setEditingBus(null);
      reset();
      loadData();
    } catch (error) {
      console.error('Error saving bus:', error);
      toast.error('Failed to save bus');
    }
  };

  const handleEdit = (bus) => {
    setEditingBus(bus);
    reset({
      busNumber: bus.busNumber,
      routeId: bus.routeId._id,
      driverName: bus.driverName,
      driverPhone: bus.driverPhone,
      capacity: bus.capacity,
      vehicleType: bus.vehicleType,
      status: bus.status
    });
    setIsFormOpen(true);
  };

  const handleCancel = () => {
    setIsFormOpen(false);
    setEditingBus(null);
    reset();
  };

  if (loading) {
    return <LoadingSpinner text="Loading buses..." />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Bus Fleet Management</h1>
            <p className="mt-2 text-gray-600">
              Manage your bus fleet and assignments
            </p>
          </div>
          <button
            onClick={() => setIsFormOpen(true)}
            className="btn-primary flex items-center space-x-2"
          >
            <Plus className="h-4 w-4" />
            <span>Add Bus</span>
          </button>
        </div>

        {/* Bus Form */}
        {isFormOpen && (
          <div className="card mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-medium text-gray-900">
                {editingBus ? 'Edit Bus' : 'Add New Bus'}
              </h2>
              <button
                onClick={handleCancel}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Bus Number
                  </label>
                  <input
                    {...register('busNumber', { required: 'Bus number is required' })}
                    type="text"
                    className="input-field"
                    placeholder="MH-15-AB-1234"
                  />
                  {errors.busNumber && (
                    <p className="text-red-500 text-xs mt-1">{errors.busNumber.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Route
                  </label>
                  <select
                    {...register('routeId', { required: 'Route is required' })}
                    className="input-field"
                  >
                    <option value="">Select Route</option>
                    {routes.map(route => (
                      <option key={route._id} value={route._id}>
                        {route.routeNumber} - {route.name}
                      </option>
                    ))}
                  </select>
                  {errors.routeId && (
                    <p className="text-red-500 text-xs mt-1">{errors.routeId.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Driver Name
                  </label>
                  <input
                    {...register('driverName', { required: 'Driver name is required' })}
                    type="text"
                    className="input-field"
                    placeholder="Suresh Patil"
                  />
                  {errors.driverName && (
                    <p className="text-red-500 text-xs mt-1">{errors.driverName.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Driver Phone
                  </label>
                  <input
                    {...register('driverPhone', { required: 'Driver phone is required' })}
                    type="tel"
                    className="input-field"
                    placeholder="+91-9876543210"
                  />
                  {errors.driverPhone && (
                    <p className="text-red-500 text-xs mt-1">{errors.driverPhone.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Capacity
                  </label>
                  <input
                    {...register('capacity', { 
                      required: 'Capacity is required',
                      min: { value: 1, message: 'Capacity must be positive' }
                    })}
                    type="number"
                    className="input-field"
                    placeholder="45"
                  />
                  {errors.capacity && (
                    <p className="text-red-500 text-xs mt-1">{errors.capacity.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Vehicle Type
                  </label>
                  <select
                    {...register('vehicleType', { required: 'Vehicle type is required' })}
                    className="input-field"
                  >
                    <option value="">Select Type</option>
                    <option value="bus">Bus</option>
                    <option value="minibus">Mini Bus</option>
                    <option value="tempo">Tempo</option>
                  </select>
                  {errors.vehicleType && (
                    <p className="text-red-500 text-xs mt-1">{errors.vehicleType.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Status
                  </label>
                  <select
                    {...register('status', { required: 'Status is required' })}
                    className="input-field"
                  >
                    <option value="running">Running</option>
                    <option value="stopped">Stopped</option>
                    <option value="maintenance">Maintenance</option>
                    <option value="breakdown">Breakdown</option>
                  </select>
                  {errors.status && (
                    <p className="text-red-500 text-xs mt-1">{errors.status.message}</p>
                  )}
                </div>
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary flex items-center space-x-2"
                >
                  <Save className="h-4 w-4" />
                  <span>{editingBus ? 'Update Bus' : 'Create Bus'}</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Buses Grid */}
        <div className="grid gap-6">
          {buses.length === 0 ? (
            <div className="card text-center py-12">
              <Bus className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No buses found. Add your first bus!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {buses.map((bus) => (
                <div key={bus._id} className="card">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">
                        {bus.busNumber}
                      </h3>
                      <p className="text-sm text-gray-600">
                        Route: {bus.routeId.routeNumber} - {bus.routeId.name}
                      </p>
                    </div>
                    <div className="flex space-x-1">
                      <button
                        onClick={() => handleEdit(bus)}
                        className="p-1 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Phone:</span>
                      <span className="font-medium">{bus.driverPhone}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Capacity:</span>
                      <span className="font-medium">{bus.currentCapacity || 0}/{bus.capacity}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Type:</span>
                      <span className="font-medium capitalize">{bus.vehicleType}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Status:</span>
                      <span className={`font-medium ${getBusStatusColor(bus.status)}`}>
                        {getBusStatusText(bus.status)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminBuses;