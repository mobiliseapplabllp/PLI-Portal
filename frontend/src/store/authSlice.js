import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getMeApi, logoutApi, requestOtpApi, verifyOtpApi } from '../api/auth.api';

// Sign-in is email-OTP only: request a code, then verify it.
export const requestOtp = createAsyncThunk('auth/requestOtp', async (identifier, { rejectWithValue }) => {
  try {
    const res = await requestOtpApi(identifier);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.error?.message || 'Could not send the code');
  }
});

export const verifyOtp = createAsyncThunk('auth/verifyOtp', async ({ identifier, code }, { rejectWithValue }) => {
  try {
    const res = await verifyOtpApi(identifier, code);
    const { token, user } = res.data.data;
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    return { token, user };
  } catch (err) {
    return rejectWithValue(err.response?.data?.error?.message || 'Invalid code');
  }
});

// SSO hands back only a token via the URL fragment (see LoginPage.jsx) — this
// stores it, then calls /me to get the user, same end state verifyOtp reaches.
export const loginWithSsoToken = createAsyncThunk('auth/loginWithSsoToken', async (token, { dispatch, rejectWithValue }) => {
  localStorage.setItem('token', token);
  const result = await dispatch(loadUser());
  if (result.meta.requestStatus === 'rejected') {
    localStorage.removeItem('token');
    return rejectWithValue('Could not complete sign-in. Please try again.');
  }
  localStorage.setItem('user', JSON.stringify(result.payload));
  return { token, user: result.payload };
});

export const loadUser = createAsyncThunk('auth/loadUser', async (_, { rejectWithValue }) => {
  try {
    const res = await getMeApi();
    return res.data.data;
  } catch (err) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    return rejectWithValue('Session expired');
  }
});

export const logoutUser = createAsyncThunk('auth/logout', async () => {
  try {
    await logoutApi();
  } finally {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }
});

// A corrupt localStorage entry must not take the whole app down at import time
const readStoredUser = () => {
  try {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    localStorage.removeItem('user');
    return null;
  }
};

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: readStoredUser(),
    token: localStorage.getItem('token') || null,
    loading: false,
    error: null,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // OTP verification is the only sign-in path
      .addCase(verifyOtp.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(verifyOtp.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
      })
      .addCase(verifyOtp.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // SSO sign-in — same shape/outcome as verifyOtp
      .addCase(loginWithSsoToken.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginWithSsoToken.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
      })
      .addCase(loginWithSsoToken.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Load user
      .addCase(loadUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(loadUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(loadUser.rejected, (state) => {
        state.loading = false;
        state.user = null;
        state.token = null;
      })
      // Logout
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.token = null;
      });
  },
});

export const { clearError } = authSlice.actions;
export default authSlice.reducer;
