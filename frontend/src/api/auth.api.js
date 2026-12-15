import api from './axios';

// Authentication is email-OTP only — a 6-digit code is sent to the account's
// registered email address. There is no password endpoint.
export const requestOtpApi = (identifier) => api.post('/auth/otp/request', { identifier });
export const verifyOtpApi = (identifier, code) => api.post('/auth/otp/verify', { identifier, code });

export const logoutApi = () => api.post('/auth/logout');
export const getMeApi = () => api.get('/auth/me');

// Azure Entra SSO — optional, sits alongside OTP. /sso/login is a full-page
// redirect (not an AJAX call), so it's a plain URL the login button navigates
// to, not a function here.
export const getSsoStatusApi = () => api.get('/auth/sso/status');
export const SSO_LOGIN_URL = '/api/auth/sso/login';
