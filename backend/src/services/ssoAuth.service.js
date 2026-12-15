/**
 * Azure Entra ID (OIDC) Single Sign-On — confidential authorization-code + PKCE flow.
 * Ported from the separate `helpdesk` project's working implementation, adapted to
 * this app's data model and auth conventions.
 *
 *   GET /api/auth/sso/login    → set a signed, http-only transaction cookie (state + PKCE
 *                                verifier) and redirect the browser to Entra.
 *   GET /api/auth/sso/callback → validate the cookie + state (CSRF), exchange the code,
 *                                find the user by verified email, issue the app's own JWT
 *                                via the SAME completeLogin() path OTP uses, hand it to the
 *                                SPA via the URL fragment.
 *
 * Deliberately DOES NOT auto-create ("JIT provision") users, unlike the reference
 * implementation. This app's `employeeCode` is mandatory + unique and tied to real HR
 * onboarding (department, manager, role, etc.) — fabricating one for an unknown Entra
 * account would risk creating a malformed/orphaned user row. An Entra-authenticated
 * person who has no matching PLI-Portal account is told to contact their admin instead.
 *
 * Security (same approach as the reference, verified independently, not just trusted):
 *   - PKCE (S256) + a signed HttpOnly/Secure/SameSite=Lax transaction cookie — stateless,
 *     so safe across multiple backend instances and immune to memory-exhaustion DoS.
 *   - State (CSRF) check with a timing-safe comparison.
 *   - Fixed POST_LOGIN_URL (no open redirect), domain allow-list, e-mail format check.
 *   - Generic client-facing errors, no secrets/tokens ever logged.
 *   - Fails CLOSED, not open: isSsoConfigured() gates everything. If any required env
 *     var is missing or ever removed, these routes just answer 503 — OTP login (a
 *     completely independent code path) keeps working regardless.
 */
const jwt = require('jsonwebtoken');
const { createHmac, createHash, timingSafeEqual } = require('crypto');
const { ConfidentialClientApplication, CryptoProvider } = require('@azure/msal-node');
const logger = require('../utils/logger');

const TENANT = (process.env.ENTRA_SSO_TENANT_ID || '').trim();
const CLIENT_ID = (process.env.ENTRA_SSO_CLIENT_ID || '').trim();
const CLIENT_SECRET = (process.env.ENTRA_SSO_CLIENT_SECRET || '').trim();
const REDIRECT_URI = (process.env.ENTRA_SSO_REDIRECT_URI || '').trim();
const POST_LOGIN_URL = (process.env.ENTRA_SSO_POST_LOGIN_URL || process.env.FRONTEND_URL || '').trim().replace(/\/$/, '');
const ALLOWED_DOMAIN = (process.env.ENTRA_SSO_ALLOWED_DOMAIN || '').toLowerCase().trim();
const SCOPES = ['openid', 'profile', 'email'];
const TX_COOKIE = 'pli_sso_tx';
const TX_TTL_MS = 10 * 60 * 1000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const isSsoConfigured = () => !!(TENANT && CLIENT_ID && CLIENT_SECRET && REDIRECT_URI && POST_LOGIN_URL);

// Transaction-cookie signing key — derived from JWT_SECRET but distinct from it
// (separate namespace via the suffix), so the app JWT key is never reused directly.
const TX_KEY = createHash('sha256').update(`${process.env.JWT_SECRET || ''}::pli-sso-tx`).digest();

let cca = null;
function client() {
  if (!cca) {
    cca = new ConfidentialClientApplication({
      auth: {
        clientId: CLIENT_ID,
        authority: `https://login.microsoftonline.com/${TENANT}`,
        clientSecret: CLIENT_SECRET,
      },
    });
  }
  return cca;
}
const pkce = new CryptoProvider();

function signTx(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const mac = createHmac('sha256', TX_KEY).update(body).digest('base64url');
  return `${body}.${mac}`;
}
function verifyTx(value) {
  if (typeof value !== 'string' || !value.includes('.')) return null;
  const [body, mac] = value.split('.');
  let expected;
  try {
    expected = createHmac('sha256', TX_KEY).update(body).digest('base64url');
  } catch {
    return null;
  }
  const a = Buffer.from(mac);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (!payload || typeof payload.e !== 'number' || Date.now() > payload.e) return null;
    return payload;
  } catch {
    return null;
  }
}

const TX_COOKIE_OPTS = { httpOnly: true, secure: true, sameSite: 'lax', path: '/api/auth/sso', maxAge: TX_TTL_MS };

/** Reads one cookie by name from the raw Cookie header — avoids adding the
 * cookie-parser dependency just for this one signed value. */
function readCookie(req, name) {
  const header = req.headers.cookie;
  if (!header) return null;
  for (const part of header.split(';')) {
    const eq = part.indexOf('=');
    if (eq === -1) continue;
    if (part.slice(0, eq).trim() === name) return decodeURIComponent(part.slice(eq + 1).trim());
  }
  return null;
}

/** Builds the Entra authorization URL and the signed transaction cookie value to set alongside it. */
async function buildAuthRequest() {
  const { verifier, challenge } = await pkce.generatePkceCodes();
  const state = pkce.createNewGuid();
  const cookieValue = signTx({ s: state, v: verifier, e: Date.now() + TX_TTL_MS });
  const url = await client().getAuthCodeUrl({
    scopes: SCOPES,
    redirectUri: REDIRECT_URI,
    responseMode: 'query',
    codeChallenge: challenge,
    codeChallengeMethod: 'S256',
    state,
    prompt: 'select_account',
  });
  return { url, cookieValue };
}

/**
 * Exchanges the Entra auth code for the app's own JWT via completeLogin().
 * Throws SsoError (with a short, URL-fragment-safe `code`) on any failure — the
 * route handler turns that into a redirect, never a raw 500.
 */
class SsoError extends Error {
  constructor(code) { super(code); this.code = code; }
}

async function handleCallback({ code, state, error, txCookieValue, ipAddress }) {
  // Lazy require — avoids a circular require at module load time (auth.service
  // doesn't need to know about SSO, but SSO reuses its completeLogin/findByIdentifier).
  const { completeLogin, findByIdentifier } = require('./auth.service');

  if (error) throw new SsoError('entra_rejected');

  const tx = verifyTx(txCookieValue);
  if (!tx || !code || !state || tx.s !== String(state)) throw new SsoError('state_mismatch');

  let claims;
  try {
    const tr = await client().acquireTokenByCode({
      code: String(code),
      scopes: SCOPES,
      redirectUri: REDIRECT_URI,
      codeVerifier: tx.v,
    });
    claims = tr.idTokenClaims || {};
  } catch (e) {
    logger.warn(`SSO token exchange failed: ${e.message}`);
    throw new SsoError('token_exchange_failed');
  }

  // preferred_username is the verified UPN for organisational accounts — prefer it.
  const email = String(claims.preferred_username || claims.email || claims.upn || '').toLowerCase().trim();
  if (!EMAIL_RE.test(email)) throw new SsoError('no_email_claim');
  if (ALLOWED_DOMAIN && !email.endsWith('@' + ALLOWED_DOMAIN)) {
    logger.warn(`SSO blocked — domain not allowed for "${email}"`);
    throw new SsoError('domain_not_allowed');
  }

  // No JIT provisioning — the account must already exist (see module comment).
  const user = await findByIdentifier(email);
  if (!user) {
    logger.warn(`SSO login — no matching account for "${email}"`);
    throw new SsoError('account_not_found');
  }
  if (!user.isActive) throw new SsoError('account_disabled');

  const { token, refreshToken } = await completeLogin(user, ipAddress, 'sso');
  return { token, refreshToken };
}

module.exports = {
  isSsoConfigured,
  buildAuthRequest,
  handleCallback,
  SsoError,
  TX_COOKIE,
  TX_COOKIE_OPTS,
  POST_LOGIN_URL,
  readCookie,
};
