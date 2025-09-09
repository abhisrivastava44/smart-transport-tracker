import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, MapPin, Save, X } from 'lucide-react';
import { useForm, useFieldArray } from 'react-hook-form';
import ApiService from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const DEFAULT_COORDS = { lat: 20.0063, lng: 73.7904 };

const AdminRoutes = () => {
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingRoute, setEditingRoute] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting }
  } = useForm({
    defaultValues: {
      routeNumber: '',
      name: '',
      description: '',
      fare: 0,
      estimatedDuration: 0,
      stops: [{ name: '', coordinates: { ...DEFAULT_COORDS } }]
    }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'stops'
  });

  useEffect(() => {
    loadRoutes();
  }, []);

  const loadRoutes = async () => {
    try {
      setLoading(true);
      const response = await ApiService.getRoutes();
      setRoutes(Array.isArray(response?.data) ? response.data : []);
    } catch (error) {
      console.error('Error loading routes:', error);
      toast.error('Failed to load routes');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data) => {
    try {
      // basic guard: at least 2 stops to define a route
      if (!data.stops || data.stops.length < 2) {
        toast.error('A route must have at least 2 stops.');
        return;
      }

      // Normalize numeric inputs
      const fareNum = Number(data.fare);
      const durNum = Number(data.estimatedDuration);

      const processedData = {
        ...data,
        fare: Number.isFinite(fareNum) ? fareNum : 0,
        estimatedDuration: Number.isFinite(durNum) ? durNum : 0,
        // Add stopIndex to each stop
        stops: data.stops.map((stop, index) => ({
          name: stop.name?.trim() ?? '',
          coordinates: {
            lat: Number(stop.coordinates?.lat),
            lng: Number(stop.coordinates?.lng)
          },
          stopIndex: index
        }))
      };

      if (editingRoute) {
        await ApiService.updateRoute(editingRoute._id, processedData);
        toast.success('Route updated successfully');
      } else {
        await ApiService.createRoute(processedData);
        toast.success('Route created successfully');
      }

      setIsFormOpen(false);
      setEditingRoute(null);
      reset();
      loadRoutes();
    } catch (error) {
      console.error('Error saving route:', error);
      toast.error(error?.response?.data?.message || 'Failed to save route');
    }
  };

  const handleEdit = (route) => {
    setEditingRoute(route);
    reset({
      routeNumber: route.routeNumber || '',
      name: route.name || '',
      description: route.description || '',
      fare: route.fare ?? 0,
      estimatedDuration: route.estimatedDuration ?? 0,
      stops: (route.stops || []).map((s) => ({
        name: s.name || '',
        coordinates: {
          lat: Number(s.coordinates?.lat ?? DEFAULT_COORDS.lat),
          lng: Number(s.coordinates?.lng ?? DEFAULT_COORDS.lng)
        }
      }))
    });
    setIsFormOpen(true);
  };

  const handleDelete = async (routeId) => {
    if (window.confirm('Are you sure you want to delete this route?')) {
      try {
        await ApiService.deleteRoute(routeId);
        toast.success('Route deleted successfully');
        loadRoutes();
      } catch (error) {
        console.error('Error deleting route:', error);
        toast.error('Failed to delete route');
      }
    }
  };

  const openCreateForm = () => {
    setEditingRoute(null);
    reset({
      routeNumber: '',
      name: '',
      description: '',
      fare: 0,
      estimatedDuration: 0,
      stops: [{ name: '', coordinates: { ...DEFAULT_COORDS } }]
    });
    setIsFormOpen(true);
  };

  const handleCancel = () => {
    setIsFormOpen(false);
    setEditingRoute(null);
    reset();
  };

  if (loading) {
    return <LoadingSpinner text="Loading routes..." />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Route Management</h1>
            <p className="mt-2 text-gray-600">Manage bus routes and stops</p>
          </div>
          <button onClick={openCreateForm} className="btn-primary flex items-center space-x-2">
            <Plus className="h-4 w-4" />
            <span>Add Route</span>
          </button>
        </div>

        {/* Route Form */}
        {isFormOpen && (
          <div className="card mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-medium text-gray-900">
                {editingRoute ? 'Edit Route' : 'Add New Route'}
              </h2>
              <button onClick={handleCancel} className="text-gray-400 hover:text-gray-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Basic Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Route Number
                  </label>
                  <input
                    {...register('routeNumber', {
                      required: 'Route number is required',
                      maxLength: { value: 20, message: 'Max 20 characters' }
                    })}
                    type="text"
                    className="input-field"
                    placeholder="R001"
                  />
                  {errors.routeNumber && (
                    <p className="text-red-500 text-xs mt-1">{errors.routeNumber.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Route Name
                  </label>
                  <input
                    {...register('name', {
                      required: 'Route name is required',
                      maxLength: { value: 80, message: 'Max 80 characters' }
                    })}
                    type="text"
                    className="input-field"
                    placeholder="Railway Station to IT Park"
                  />
                  {errors.name && (
                    <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  {...register('description')}
                  className="input-field"
                  rows={2}
                  placeholder="Route description..."
                />
              </div>

              {/* Fare / Duration */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Fare (₹)
                  </label>
                  <input
                    {...register('fare', {
                      required: 'Fare is required',
                      valueAsNumber: true,
                      min: { value: 0, message: 'Fare must be positive' }
                    })}
                    type="number"
                    className="input-field"
                    placeholder="15"
                  />
                  {errors.fare && (
                    <p className="text-red-500 text-xs mt-1">{errors.fare.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Duration (minutes)
                  </label>
                  <input
                    {...register('estimatedDuration', {
                      required: 'Duration is required',
                      valueAsNumber: true,
                      min: { value: 1, message: 'Duration must be positive' }
                    })}
                    type="number"
                    className="input-field"
                    placeholder="35"
                  />
                  {errors.estimatedDuration && (
                    <p className="text-red-500 text-xs mt-1">{errors.estimatedDuration.message}</p>
                  )}
                </div>
              </div>

              {/* Stops Section */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <label className="block text-sm font-medium text-gray-700">
                    Route Stops
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      append({ name: '', coordinates: { ...DEFAULT_COORDS } })
                    }
                    className="text-sm text-primary-600 hover:text-primary-700 flex items-center space-x-1"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Stop</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {fields.map((field, index) => (
                    <div key={field.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start justify-between mb-3">
                        <span className="text-sm font-medium text-gray-700">Stop {index + 1}</span>
                        {fields.length > 1 && (
                          <button
                            type="button"
                            onClick={() => remove(index)}
                            className="text-red-500 hover:text-red-700"
                            title="Remove stop"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div className="md:col-span-1">
                          <input
                            {...register(`stops.${index}.name`, {
                              required: 'Stop name is required',
                              maxLength: { value: 80, message: 'Max 80 characters' }
                            })}
                            type="text"
                            className="input-field"
                            placeholder="Stop name"
                          />
                          {errors?.stops?.[index]?.name && (
                            <p className="text-red-500 text-xs mt-1">
                              {errors.stops[index].name.message}
                            </p>
                          )}
                        </div>
                        <div>
                          <input
                            {...register(`stops.${index}.coordinates.lat`, {
                              required: 'Latitude is required',
                              valueAsNumber: true
                            })}
                            type="number"
                            step="any"
                            className="input-field"
                            placeholder="Latitude"
                          />
                          {errors?.stops?.[index]?.coordinates?.lat && (
                            <p className="text-red-500 text-xs mt-1">
                              {errors.stops[index].coordinates.lat.message}
                            </p>
                          )}
                        </div>
                        <div>
                          <input
                            {...register(`stops.${index}.coordinates.lng`, {
                              required: 'Longitude is required',
                              valueAsNumber: true
                            })}
                            type="number"
                            step="any"
                            className="input-field"
                            placeholder="Longitude"
                          />
                          {errors?.stops?.[index]?.coordinates?.lng && (
                            <p className="text-red-500 text-xs mt-1">
                              {errors.stops[index].coordinates.lng.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="btn-secondary"
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary flex items-center space-x-2"
                  disabled={isSubmitting}
                >
                  <Save className="h-4 w-4" />
                  <span>{editingRoute ? 'Update Route' : 'Create Route'}</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Routes List */}
        <div className="grid gap-6">
          {routes.length === 0 ? (
            <div className="card text-center py-12">
              <MapPin className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No routes found. Create your first route!</p>
            </div>
          ) : (
            routes.map((route) => (
              <div key={route._id} className="card">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <span className="bg-primary-100 text-primary-800 text-sm font-medium px-3 py-1 rounded">
                        {route.routeNumber}
                      </span>
                      <h3 className="text-lg font-medium text-gray-900">{route.name}</h3>
                    </div>

                    {route.description && (
                      <p className="text-gray-600 mb-3">{route.description}</p>
                    )}

                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-3">
                      <span>{route.stops?.length ?? 0} stops</span>
                      <span>₹{route.fare ?? '-'}</span>
                      <span>{route.estimatedDuration ?? '-'} min</span>
                      {route.distance != null && <span>{route.distance} km</span>}
                    </div>

                    <div className="text-sm text-gray-600">
                      <strong>Route:</strong>{' '}
                      {route.stops?.[0]?.name || '—'} → {route.stops?.[route.stops.length - 1]?.name || '—'}
                    </div>
                  </div>

                  <div className="flex space-x-2 ml-4">
                    <button
                      onClick={() => handleEdit(route)}
                      className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded"
                      title="Edit"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(route._id)}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Stops Preview */}
                {Array.isArray(route.stops) && route.stops.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Stops:</h4>
                    <div className="flex flex-wrap gap-2">
                      {route.stops.map((stop, index) => (
                        <span
                          key={`${route._id}-stop-${index}`}
                          className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded"
                        >
                          {index + 1}. {stop.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminRoutes;
