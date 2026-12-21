import { Router } from 'express';
import { verifyJWT } from '../../middlewares/auth.middleware';
import { validate } from '../../middlewares/validate.middleware';
import * as historyController from './history.controller';
import { historyIdParamSchema, listHistoryQuerySchema } from './history.validation';

const router = Router();

// All history routes require authentication
router.use(verifyJWT);

router.get(
  '/',
  validate({ query: listHistoryQuerySchema }),
  historyController.listHistory,
);

router.get('/summary', historyController.getHistorySummary);

router.patch('/read-all', historyController.markAllHistoryAsRead);

router.patch(
  '/:id/read',
  validate({ params: historyIdParamSchema }),
  historyController.markHistoryAsRead,
);

router.get(
  '/:id',
  validate({ params: historyIdParamSchema }),
  historyController.getHistoryById,
);

export default router;
