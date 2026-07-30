import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { requireAdmin } from '../middleware/requireAdmin';
import {
  createVehicle,
  listVehicles,
  searchVehicles,
  updateVehicleById,
  deleteVehicleById,
  purchaseVehicleById,
  restockVehicleById,
} from '../controllers/vehicleController';

const router = Router();

// Every vehicle route requires a logged-in user.
router.use(authenticate);

// IMPORTANT: /search must be registered before /:id, or Express will treat
// "search" as an :id path parameter.
router.get('/search', searchVehicles);

router.post('/', createVehicle);
router.get('/', listVehicles);
router.put('/:id', updateVehicleById);
router.delete('/:id', requireAdmin, deleteVehicleById);

router.post('/:id/purchase', purchaseVehicleById);
router.post('/:id/restock', requireAdmin, restockVehicleById);

export default router;
