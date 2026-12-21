import { Router } from 'express';
import { ROLES } from '../../constants/roles';
import { verifyJWT } from '../../middlewares/auth.middleware';
import { authorizeRoles } from '../../middlewares/rbac.middleware';
import { validate } from '../../middlewares/validate.middleware';
import * as allocationController from './allocation.controller';
import {
  allocationAssetIdParamSchema,
  allocationIdParamSchema,
  bulkCheckOutSchema,
  checkInAllocationSchema,
  checkOutAllocationSchema,
  listAllocationsQuerySchema,
  myAllocationsQuerySchema,
} from './allocation.validation';

const router = Router();

// All allocation routes require authentication
router.use(verifyJWT);

router.get(
  '/',
  authorizeRoles(ROLES.ADMIN, ROLES.MANAGER),
  validate({ query: listAllocationsQuerySchema }),
  allocationController.listAllocations,
);

router.get(
  '/my',
  validate({ query: myAllocationsQuerySchema }),
  allocationController.getMyAllocations,
);

router.post(
  '/check-in',
  authorizeRoles(ROLES.ADMIN, ROLES.MANAGER),
  validate({ body: checkInAllocationSchema }),
  allocationController.checkInAllocation,
);

router.post(
  '/bulk-check-out',
  authorizeRoles(ROLES.ADMIN, ROLES.MANAGER),
  validate({ body: bulkCheckOutSchema }),
  allocationController.bulkCheckOutByAssetIds,
);

router.post(
  '/asset/:assetId/check-out',
  authorizeRoles(ROLES.ADMIN, ROLES.MANAGER),
  validate({ params: allocationAssetIdParamSchema, body: checkOutAllocationSchema }),
  allocationController.checkOutAllocationByAssetId,
);

router.post(
  '/:id/check-out',
  authorizeRoles(ROLES.ADMIN, ROLES.MANAGER, ROLES.EMPLOYEE),
  validate({ params: allocationIdParamSchema, body: checkOutAllocationSchema }),
  allocationController.checkOutAllocationById,
);

router.post(
  '/:id/request-return',
  authorizeRoles(ROLES.ADMIN, ROLES.MANAGER, ROLES.EMPLOYEE),
  validate({ params: allocationIdParamSchema, body: checkOutAllocationSchema }),
  allocationController.requestAllocationReturn,
);

export default router;
