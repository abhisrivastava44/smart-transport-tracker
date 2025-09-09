import express from 'express';
import {
  getAllBuses,
  getBus,
  createBus,
  updateBus,
  getBusesByRoute
} from '../controllers/busController.js';
import auth, { adminAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getAllBuses);
router.get('/:id', getBus);
router.get('/route/:routeId', getBusesByRoute);
router.post('/', adminAuth, createBus);
router.put('/:id', adminAuth, updateBus);

export default router;