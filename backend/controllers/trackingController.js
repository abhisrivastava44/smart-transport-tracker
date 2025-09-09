import BusLocation from '../models/BusLocation.js';
import Bus from '../models/Bus.js';
import Route from '../models/Route.js';

export const updateBusLocation = async (req, res) => {
  try {
    const { busId } = req.params;
    const { lat, lng, speed, heading, nextStopIndex } = req.body;

    const bus = await Bus.findById(busId).populate('routeId');
    if (!bus) {
      return res.status(404).json({ error: 'Bus not found' });
    }

    // Calculate ETA to next stop (simplified calculation)
    let estimatedArrival = null;
    if (nextStopIndex < bus.routeId.stops.length && speed > 0) {
      const averageSpeed = speed || 30; // km/h
      const estimatedMinutes = 5; // Simplified - in real app, calculate distance
      estimatedArrival = new Date(Date.now() + estimatedMinutes * 60000);
    }

    const locationUpdate = await BusLocation.findOneAndUpdate(
      { busId },
      {
        coordinates: { lat, lng },
        speed,
        heading,
        nextStopIndex,
        estimatedArrival,
        lastUpdated: new Date()
      },
      { upsert: true, new: true }
    );

    // Update bus status
    await Bus.findByIdAndUpdate(busId, {
      status: speed > 5 ? 'running' : 'stopped'
    });

    res.json({
      success: true,
      data: locationUpdate
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getBusLocation = async (req, res) => {
  try {
    const { busId } = req.params;
    
    const location = await BusLocation.findOne({ busId })
      .populate({
        path: 'busId',
        populate: { path: 'routeId' }
      });

    if (!location) {
      return res.status(404).json({ error: 'Bus location not found' });
    }

    res.json({
      success: true,
      data: location
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getAllBusLocations = async (req, res) => {
  try {
    const locations = await BusLocation.find({
      lastUpdated: { $gte: new Date(Date.now() - 5 * 60 * 1000) } // Last 5 minutes
    }).populate({
      path: 'busId',
      populate: { path: 'routeId' }
    });

    res.json({
      success: true,
      data: locations
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getRouteETA = async (req, res) => {
  try {
    const { routeId, stopIndex } = req.params;
    
    const buses = await BusLocation.find({})
      .populate({
        path: 'busId',
        match: { routeId: routeId }
      });

    const activeBuses = buses.filter(bus => bus.busId !== null);
    
    const etaData = activeBuses.map(busLocation => {
      const currentStop = busLocation.nextStopIndex;
      const targetStop = parseInt(stopIndex);
      
      let eta = null;
      if (currentStop <= targetStop) {
        // Simplified ETA calculation
        const stopsAway = targetStop - currentStop;
        const minutesPerStop = 3; // Average time per stop
        eta = new Date(Date.now() + stopsAway * minutesPerStop * 60000);
      }
      
      return {
        busId: busLocation.busId._id,
        busNumber: busLocation.busId.busNumber,
        currentStop: currentStop,
        eta: eta
      };
    });

    res.json({
      success: true,
      data: etaData
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};