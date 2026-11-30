import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { allowedOrigins, isProduction } from './config/env.js';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.js';
import { apiLimiter } from './middlewares/rateLimit.js';
import { requestLogger } from './middlewares/requestLogger.js';
import apiRoutes from './routes/index.js';
import { ApiError } from './utils/ApiError.js';

const app = express();

// Required for rate limiting and secure cookies behind a reverse proxy
// (Render, Railway, Fly.io, Nginx, etc.).
if (isProduction) {
  app.set('trust proxy', 1);
}

app.disable('x-powered-by');

// Security headers.
app.use(helmet());

// Allow the configured frontend origin(s) and send cookies across origins.
app.use(
  cors({
    origin(origin, callback) {
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        (!isProduction && (origin.includes('localhost') || origin.includes('127.0.0.1') || origin.includes('10.') || origin.includes('192.168.')))
      ) {
        return callback(null, true);
      }

      return callback(
        ApiError.forbidden(
          `Origin ${origin} is not allowed. Check CLIENT_URL in backend/.env.`,
        ),
      );
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  }),
);

// Body parsers with a small limit to reduce abuse.
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(cookieParser());

if (!isProduction) {
  app.use(requestLogger);
}

// All API traffic is rate limited; auth routes add a stricter limiter.
app.use('/api', apiLimiter, apiRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;