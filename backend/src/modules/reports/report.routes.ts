import { Router } from 'express';
import { ROLES } from '../../constants/roles';
import { verifyJWT } from '../../middlewares/auth.middleware';
import { authorizeRoles } from '../../middlewares/rbac.middleware';
import { validate } from '../../middlewares/validate.middleware';
import * as reportController from './report.controller';
import { downloadReportQuerySchema, generateReportSchema } from './report.validation';

const router = Router();

// All report routes require authentication and report-viewing roles
router.use(verifyJWT);
router.use(authorizeRoles(ROLES.ADMIN, ROLES.MANAGER, ROLES.VIEWER));

router.post(
  '/generate',
  validate({ body: generateReportSchema }),
  reportController.generateReport,
);

router.get(
  '/download',
  validate({ query: downloadReportQuerySchema }),
  reportController.downloadReport,
);

export default router;
