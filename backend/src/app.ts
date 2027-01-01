import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { Application } from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import { env } from './config/env';
import { errorHandler, notFoundHandler } from './middlewares/error.middleware';
import authRouter from './modules/auth/auth.routes';
import allocationRouter from './modules/allocations/allocation.routes';
import assetRouter from './modules/assets/asset.routes';
import employeeRouter from './modules/employees/employee.routes';
import historyRouter from './modules/history/history.routes';
import maintenanceRouter from './modules/maintenance/maintenance.routes';
import reportRouter from './modules/reports/report.routes';
import requestRouter from './modules/requests/request.routes';
import settingsRouter from './modules/settings/settings.routes';
import userRouter from './modules/auth/user.routes';
import healthRouter from './modules/health/health.routes';

const app: Application = express();

// Trust Render's reverse proxy
app.set('trust proxy', 1);

// Security headers
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: env.CORS_ORIGIN.split(',').map((origin) => origin.trim()),
    credentials: true,
  }),
);

// Rate limiting for /api routes
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', apiLimiter);

// Body & cookie parsers
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// API v1 routes
app.use('/api/v1/health', healthRouter);
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/users', userRouter);
app.use('/api/v1/employees', employeeRouter);
app.use('/api/v1/assets', assetRouter);
app.use('/api/v1/allocations', allocationRouter);
app.use('/api/v1/maintenance', maintenanceRouter);
app.use('/api/v1/requests', requestRouter);
app.use('/api/v1/history', historyRouter);
app.use('/api/v1/reports', reportRouter);
app.use('/api/v1/settings', settingsRouter);

// 404 & centralized error handling
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
