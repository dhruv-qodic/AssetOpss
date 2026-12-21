import { Router } from 'express';
import { verifyJWT } from '../../middlewares/auth.middleware';
import { validate } from '../../middlewares/validate.middleware';
import * as settingsController from './settings.controller';
import { updateSettingsSchema } from './settings.validation';

const router = Router();

router.use(verifyJWT);

router.get('/', settingsController.getSettings);
router.patch('/', validate({ body: updateSettingsSchema }), settingsController.updateSettings);
router.post('/reset', settingsController.resetSettings);

export default router;
