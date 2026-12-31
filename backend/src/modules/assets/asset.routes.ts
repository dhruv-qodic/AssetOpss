import { Router } from 'express';
import { ROLES } from '../../constants/roles';
import { verifyJWT } from '../../middlewares/auth.middleware';
import { authorizeRoles } from '../../middlewares/rbac.middleware';
import { validate } from '../../middlewares/validate.middleware';
import * as assetController from './asset.controller';
import {
  assetIdParamSchema,
  bulkCreateAssetsSchema,
  bulkUpdateAssetStatusSchema,
  createAssetSchema,
  exportAssetsQuerySchema,
  listAssetsQuerySchema,
  updateAssetSchema,
} from './asset.validation';

const router = Router();

// All asset routes require authentication
router.use(verifyJWT);

router.get(
  '/available',
  validate({ query: listAssetsQuerySchema }),
  assetController.listAvailableAssets,
);

router.get(
  '/',
  authorizeRoles(ROLES.ADMIN, ROLES.MANAGER),
  validate({ query: listAssetsQuerySchema }),
  assetController.listAssets,
);

router.get(
  '/export',
  authorizeRoles(ROLES.ADMIN, ROLES.MANAGER),
  validate({ query: exportAssetsQuerySchema }),
  assetController.exportAssets,
);

router.post(
  '/',
  authorizeRoles(ROLES.ADMIN, ROLES.MANAGER),
  validate({ body: createAssetSchema }),
  assetController.createAsset,
);

router.post(
  '/bulk',
  authorizeRoles(ROLES.ADMIN, ROLES.MANAGER),
  validate({ body: bulkCreateAssetsSchema }),
  assetController.bulkCreateAssets,
);

router.patch(
  '/bulk-status',
  authorizeRoles(ROLES.ADMIN, ROLES.MANAGER),
  validate({ body: bulkUpdateAssetStatusSchema }),
  assetController.bulkUpdateAssetStatus,
);

router.get(
  '/:id',
  validate({ params: assetIdParamSchema }),
  assetController.getAssetById,
);

router.patch(
  '/:id',
  authorizeRoles(ROLES.ADMIN, ROLES.MANAGER),
  validate({ params: assetIdParamSchema, body: updateAssetSchema }),
  assetController.updateAsset,
);

router.delete(
  '/:id',
  authorizeRoles(ROLES.ADMIN),
  validate({ params: assetIdParamSchema }),
  assetController.deleteAsset,
);

export default router;
