import express from 'express';
import {
  getAllRoutes,
  getRoute,
  createRoute,
  updateRoute,
  deleteRoute
} from '../controllers/routeController.js';
import auth, { adminAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getAllRoutes);
router.get('/:id', getRoute);
router.post('/', adminAuth, createRoute);
router.put('/:id', adminAuth, updateRoute);
router.delete('/:id', adminAuth, deleteRoute);

export default router;