import { Router } from 'express';
import { verifyJWT } from '../../middlewares/auth.middleware';
import { validate } from '../../middlewares/validate.middleware';
import * as authController from './auth.controller';
import { updateProfileSchema } from './auth.validation';

const router = Router();

router.patch('/profile', verifyJWT, validate({ body: updateProfileSchema }), authController.updateProfile);

export default router;
