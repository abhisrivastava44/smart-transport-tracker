import express from 'express';
import {
  updateBusLocation,
  getBusLocation,
  getAllBusLocations,
  getRouteETA
} from '../controllers/trackingController.js';
import auth from '../middleware/auth.js';

const router = express.Router();

router.get('/buses', getAllBusLocations);
router.get('/bus/:busId', getBusLocation);
router.post('/bus/:busId/location', auth, updateBusLocation);
router.get('/eta/:routeId/:stopIndex', getRouteETA);

export default router;