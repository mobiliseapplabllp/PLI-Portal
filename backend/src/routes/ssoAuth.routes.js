const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const { status, login, callback } = require('../controllers/ssoAuth.controller');

// Same throttling philosophy as the OTP routes — these are unauthenticated,
// and /login kicks off a redirect to a third party, so both get an IP limit.
const ssoLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
});
const ssoCallbackLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
});

router.get('/status', status);
router.get('/login', ssoLoginLimiter, login);
router.get('/callback', ssoCallbackLimiter, callback);

module.exports = router;
