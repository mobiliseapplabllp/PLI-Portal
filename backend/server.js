const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
require('dotenv').config({ path: require('path').join(__dirname, '.env') });

const connectDB = require('./src/config/db');
const { isDbReady } = connectDB;
const { errorHandler } = require('./src/middleware/errorHandler');
const routes = require('./src/routes');
const logger = require('./src/utils/logger');

// Fail fast rather than serving traffic with unsigned/forgeable tokens.
for (const key of ['JWT_SECRET', 'JWT_REFRESH_SECRET']) {
  if (!process.env[key] || process.env[key].length < 32) {
    console.error(`FATAL: ${key} is missing or shorter than 32 characters. Refusing to start.`);
    process.exit(1);
  }
}

const app = express();
const PORT = process.env.PORT || 5105;

// Behind Apache/nginx — required for req.ip (and therefore rate limiting) to
// reflect the real client rather than the proxy.
app.set('trust proxy', 1);
app.disable('x-powered-by');

// Security headers. CSP is left to the reverse proxy/frontend build; the API
// itself serves JSON, so the strict defaults here are safe.
app.use(helmet({ crossOriginResourcePolicy: { policy: 'same-site' } }));

// CORS: allow-list driven. CORS_ORIGINS is a comma-separated list; with none set
// we fall back to same-origin only (the SPA is served by this process in prod).
const allowedOrigins = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);
app.use(
  cors({
    origin(origin, cb) {
      if (!origin) return cb(null, true); // same-origin, curl, server-to-server
      if (allowedOrigins.length === 0 || allowedOrigins.includes(origin)) return cb(null, true);
      return cb(new Error('Not allowed by CORS'));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// HTTP request logger — skips health-check noise
morgan.token('body-size', (req) => {
  const len = req.headers['content-length'];
  return len ? `${len}b` : '-';
});
app.use(
  morgan(':method :url :status :response-time ms - :body-size', {
    stream: { write: (msg) => logger.http(msg.trim()) },
    skip: (req) => req.url === '/health',
  })
);

// Static files for uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health check (always available — shows DB readiness)
app.get('/health', (req, res) => {
  res.json({ status: 'ok', db: isDbReady() ? 'connected' : 'connecting', timestamp: new Date().toISOString() });
});

// Block API requests until DB is ready — return a clean 503
app.use('/api', (req, res, next) => {
  if (!isDbReady()) {
    return res.status(503).json({
      success: false,
      error: { message: 'Server is starting up — database connecting. Please try again in a few seconds.' },
    });
  }
  next();
});

// API Routes
app.use('/api', routes);

// Unknown API paths must answer JSON, never the SPA shell
app.use('/api', (req, res) => {
  res.status(404).json({ success: false, error: { message: 'Route not found' } });
});

// Global error handler
app.use(errorHandler);

// Serve frontend in production
const frontendBuildPath = path.join(__dirname, '..', 'frontend', 'dist');
if (require('fs').existsSync(frontendBuildPath)) {
  app.use(express.static(frontendBuildPath));
  // All non-API routes serve the React app (SPA fallback)
  app.get('*', (req, res) => {
    res.sendFile(path.join(frontendBuildPath, 'index.html'));
  });
} else {
  // 404 handler (dev mode — no frontend build)
  app.use((req, res) => {
    res.status(404).json({ success: false, error: { message: 'Route not found' } });
  });
}

app.listen(PORT, () => {
  logger.success(`Lakshya Portal API  →  http://localhost:${PORT}  (${process.env.NODE_ENV || 'development'})`);
  // Connect to DB after HTTP server is up — retries indefinitely until success
  connectDB();
  // Start scheduled jobs after DB is available
  const { startDeadlineReminderJob } = require('./src/jobs/deadlineReminder.job');
  startDeadlineReminderJob();
  const { startProjectDailyReportJob } = require('./src/jobs/projectDailyReport.job');
  startProjectDailyReportJob().catch(err => console.error('[PM DailyReport] Startup error:', err.message));
  const { startHelpdeskDailyReportJob } = require('./src/jobs/helpdeskDailyReport.job');
  startHelpdeskDailyReportJob().catch(err => console.error('[Helpdesk DailyReport] Startup error:', err.message));
  const { startSurveyCron } = require('./src/jobs/surveyCron.job');
  startSurveyCron();
  const { startRosterMailerJob } = require('./src/jobs/rosterMailer.job');
  startRosterMailerJob();
});

module.exports = app;
