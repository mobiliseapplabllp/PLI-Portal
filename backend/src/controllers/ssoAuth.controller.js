const ssoAuth = require('../services/ssoAuth.service');
const logger = require('../utils/logger');

const clientIp = (req) => req.ip || req.connection?.remoteAddress || 'unknown';

/** GET /api/auth/sso/status — lets the frontend decide whether to show the SSO button at all. */
const status = (_req, res) => {
  res.json({ success: true, data: { configured: ssoAuth.isSsoConfigured() } });
};

/** GET /api/auth/sso/login */
const login = async (_req, res) => {
  if (!ssoAuth.isSsoConfigured()) {
    return res.status(503).send('SSO is not configured on this server.');
  }
  try {
    const { url, cookieValue } = await ssoAuth.buildAuthRequest();
    res.cookie(ssoAuth.TX_COOKIE, cookieValue, ssoAuth.TX_COOKIE_OPTS);
    res.redirect(url);
  } catch (e) {
    logger.error(`SSO /login error: ${e.message}`);
    res.redirect(`${ssoAuth.POST_LOGIN_URL}/login#sso_error=login_init_failed`);
  }
};

/** GET /api/auth/sso/callback */
const callback = async (req, res) => {
  if (!ssoAuth.isSsoConfigured()) {
    return res.status(503).send('SSO is not configured on this server.');
  }
  res.clearCookie(ssoAuth.TX_COOKIE, { path: '/api/auth/sso' });

  const { code, state, error } = req.query;
  try {
    const { token } = await ssoAuth.handleCallback({
      code, state, error,
      txCookieValue: ssoAuth.readCookie(req, ssoAuth.TX_COOKIE),
      ipAddress: clientIp(req),
    });
    // Fragments are never sent to the server (absent from access logs and the
    // Referer header); the SPA reads and strips it immediately. Only the main
    // token is needed — the refreshToken is unused by this frontend today,
    // same as the OTP login path.
    res.redirect(`${ssoAuth.POST_LOGIN_URL}/login#sso_token=${encodeURIComponent(token)}`);
  } catch (e) {
    const code = e instanceof ssoAuth.SsoError ? e.code : 'unexpected_error';
    if (!(e instanceof ssoAuth.SsoError)) logger.error(`SSO /callback unexpected error: ${e.message}`);
    res.redirect(`${ssoAuth.POST_LOGIN_URL}/login#sso_error=${encodeURIComponent(code)}`);
  }
};

module.exports = { status, login, callback };
