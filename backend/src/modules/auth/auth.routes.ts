import { Router } from 'express';
import { verifyJWT } from '../../middlewares/auth.middleware';
import { validate } from '../../middlewares/validate.middleware';
import * as authController from './auth.controller';
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resendOtpSchema,
  resetPasswordSchema,
  verifyOtpSchema,
} from './auth.validation';

const router = Router();

router.post('/register', validate({ body: registerSchema }), authController.register);
router.post('/login', validate({ body: loginSchema }), authController.login);
router.post('/verify-otp', validate({ body: verifyOtpSchema }), authController.verifyOtp);
router.post('/resend-otp', validate({ body: resendOtpSchema }), authController.resendOtp);
router.post('/refresh', authController.refresh);
router.post('/logout', verifyJWT, authController.logout);
router.get('/me', verifyJWT, authController.getMe);
router.post(
  '/forgot-password',
  validate({ body: forgotPasswordSchema }),
  authController.forgotPassword,
);
router.post(
  '/reset-password',
  validate({ body: resetPasswordSchema }),
  authController.resetPassword,
);
router.post(
  '/change-password',
  verifyJWT,
  validate({ body: changePasswordSchema }),
  authController.changePassword,
);

export default router;
