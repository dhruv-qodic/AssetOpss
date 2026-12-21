import { Router } from 'express';
import { ROLES } from '../../constants/roles';
import { verifyJWT } from '../../middlewares/auth.middleware';
import { authorizeRoles } from '../../middlewares/rbac.middleware';
import { validate } from '../../middlewares/validate.middleware';
import * as maintenanceController from './maintenance.controller';
import {
  createTicketSchema,
  listTicketsQuerySchema,
  ticketIdParamSchema,
  updateTicketSchema,
} from './maintenance.validation';

const router = Router();

// All maintenance routes require authentication
router.use(verifyJWT);

router.get(
  '/',
  validate({ query: listTicketsQuerySchema }),
  maintenanceController.listTickets,
);

router.get(
  '/:id',
  validate({ params: ticketIdParamSchema }),
  maintenanceController.getTicketById,
);

router.post(
  '/',
  validate({ body: createTicketSchema }),
  maintenanceController.createTicket,
);

router.patch(
  '/:id',
  authorizeRoles(ROLES.ADMIN, ROLES.MANAGER),
  validate({ params: ticketIdParamSchema, body: updateTicketSchema }),
  maintenanceController.updateTicket,
);

router.delete(
  '/:id',
  authorizeRoles(ROLES.ADMIN, ROLES.MANAGER),
  validate({ params: ticketIdParamSchema }),
  maintenanceController.deleteTicket,
);

export default router;
