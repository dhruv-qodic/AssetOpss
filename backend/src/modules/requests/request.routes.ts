import { Router } from 'express';
import { ROLES } from '../../constants/roles';
import { verifyJWT } from '../../middlewares/auth.middleware';
import { authorizeRoles } from '../../middlewares/rbac.middleware';
import { validate } from '../../middlewares/validate.middleware';
import * as requestController from './request.controller';
import {
  createRequestSchema,
  listRequestsQuerySchema,
  rejectRequestBodySchema,
  requestIdParamSchema,
  requestNotesBodySchema,
} from './request.validation';

const router = Router();

router.use(verifyJWT);

// Employee (and any authenticated user) endpoints
router.get(
  '/my',
  validate({ query: listRequestsQuerySchema }),
  requestController.getMyRequests,
);

router.post(
  '/',
  validate({ body: createRequestSchema }),
  requestController.createRequest,
);

// Admin & Manager endpoints
router.get(
  '/',
  authorizeRoles(ROLES.ADMIN, ROLES.MANAGER),
  validate({ query: listRequestsQuerySchema }),
  requestController.listAllRequests,
);

router.get(
  '/:id',
  validate({ params: requestIdParamSchema }),
  requestController.getRequestById,
);

router.patch(
  '/:id/review',
  authorizeRoles(ROLES.ADMIN, ROLES.MANAGER),
  validate({ params: requestIdParamSchema, body: requestNotesBodySchema }),
  requestController.markAsReviewed,
);

router.patch(
  '/:id/action',
  authorizeRoles(ROLES.ADMIN, ROLES.MANAGER),
  validate({ params: requestIdParamSchema, body: requestNotesBodySchema }),
  requestController.markActionTaken,
);

router.patch(
  '/:id/resolve',
  authorizeRoles(ROLES.ADMIN, ROLES.MANAGER),
  validate({ params: requestIdParamSchema, body: requestNotesBodySchema }),
  requestController.markAsResolved,
);

router.patch(
  '/:id/reject',
  authorizeRoles(ROLES.ADMIN, ROLES.MANAGER),
  validate({ params: requestIdParamSchema, body: rejectRequestBodySchema }),
  requestController.rejectRequest,
);

router.delete(
  '/:id',
  validate({ params: requestIdParamSchema }),
  requestController.deleteRequest,
);

export default router;
