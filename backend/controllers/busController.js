import Bus from '../models/Bus.js';
import Route from '../models/Route.js';

export const getAllBuses = async (req, res) => {
  try {
    const buses = await Bus.find({ isActive: true }).populate('routeId');
    res.json({
      success: true,
      data: buses
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getBus = async (req, res) => {
  try {
    const bus = await Bus.findById(req.params.id).populate('routeId');
    if (!bus) {
      return res.status(404).json({ error: 'Bus not found' });
    }
    
    res.json({
      success: true,
      data: bus
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const createBus = async (req, res) => {
  try {
    const bus = await Bus.create(req.body);
    await bus.populate('routeId');
    
    res.status(201).json({
      success: true,
      data: bus
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const updateBus = async (req, res) => {
  try {
    const bus = await Bus.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('routeId');
    
    if (!bus) {
      return res.status(404).json({ error: 'Bus not found' });
    }
    
    res.json({
      success: true,
      data: bus
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getBusesByRoute = async (req, res) => {
  try {
    const buses = await Bus.find({ 
      routeId: req.params.routeId, 
      isActive: true 
    }).populate('routeId');
    
    res.json({
      success: true,
      data: buses
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};