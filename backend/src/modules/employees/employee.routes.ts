import { Router } from 'express';
import { ROLES } from '../../constants/roles';
import { verifyJWT } from '../../middlewares/auth.middleware';
import { authorizeRoles } from '../../middlewares/rbac.middleware';
import { validate } from '../../middlewares/validate.middleware';
import * as employeeController from './employee.controller';
import {
  bulkCreateEmployeesSchema,
  createEmployeeSchema,
  employeeIdParamSchema,
  exportEmployeesQuerySchema,
  listEmployeesQuerySchema,
  updateEmployeeSchema,
} from './employee.validation';

const router = Router();

// All employee directory routes require authentication
router.use(verifyJWT);

router.get(
  '/',
  authorizeRoles(ROLES.ADMIN, ROLES.MANAGER),
  validate({ query: listEmployeesQuerySchema }),
  employeeController.listEmployees,
);

router.get(
  '/stats',
  authorizeRoles(ROLES.ADMIN, ROLES.MANAGER),
  employeeController.getEmployeeStats,
);

router.get(
  '/export',
  authorizeRoles(ROLES.ADMIN, ROLES.MANAGER),
  validate({ query: exportEmployeesQuerySchema }),
  employeeController.exportEmployees,
);

router.post(
  '/',
  authorizeRoles(ROLES.ADMIN),
  validate({ body: createEmployeeSchema }),
  employeeController.createEmployee,
);

router.post(
  '/bulk',
  authorizeRoles(ROLES.ADMIN),
  validate({ body: bulkCreateEmployeesSchema }),
  employeeController.bulkCreateEmployees,
);

router.get(
  '/:id',
  authorizeRoles(ROLES.ADMIN, ROLES.MANAGER),
  validate({ params: employeeIdParamSchema }),
  employeeController.getEmployeeById,
);

router.patch(
  '/:id',
  authorizeRoles(ROLES.ADMIN),
  validate({ params: employeeIdParamSchema, body: updateEmployeeSchema }),
  employeeController.updateEmployee,
);

router.delete(
  '/:id',
  authorizeRoles(ROLES.ADMIN),
  validate({ params: employeeIdParamSchema }),
  employeeController.deleteEmployee,
);

export default router;
