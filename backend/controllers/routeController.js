import Route from '../models/Route.js';

export const getAllRoutes = async (req, res) => {
  try {
    const routes = await Route.find({ isActive: true });
    res.json({
      success: true,
      data: routes
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getRoute = async (req, res) => {
  try {
    const route = await Route.findById(req.params.id);
    if (!route) {
      return res.status(404).json({ error: 'Route not found' });
    }
    
    res.json({
      success: true,
      data: route
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const createRoute = async (req, res) => {
  try {
    const route = await Route.create(req.body);
    res.status(201).json({
      success: true,
      data: route
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const updateRoute = async (req, res) => {
  try {
    const route = await Route.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!route) {
      return res.status(404).json({ error: 'Route not found' });
    }
    
    res.json({
      success: true,
      data: route
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteRoute = async (req, res) => {
  try {
    const route = await Route.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );
    
    if (!route) {
      return res.status(404).json({ error: 'Route not found' });
    }
    
    res.json({
      success: true,
      message: 'Route deactivated successfully'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};