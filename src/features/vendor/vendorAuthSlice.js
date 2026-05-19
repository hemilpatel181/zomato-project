import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/httpClient';

export const registerVendor = createAsyncThunk(
  'vendor/register',
  async (formData, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/auth/register', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Registration failed');
    }
  }
);

export const signInVendor = createAsyncThunk(
  'vendor/signIn',
  async (credentials, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/auth/login', credentials);
      return data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Sign in failed');
    }
  }
);

export const loadVendorProfile = createAsyncThunk('vendor/loadProfile', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/auth/me');
    return data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to load profile');
  }
});

const vendorAuthSlice = createSlice({
  name: 'vendor',
  initialState: { currentVendor: null, loading: false, error: null },
  reducers: {
    signOut(state) { state.currentVendor = null; },
    dismissError(state) { state.error = null; },
  },
  extraReducers: (builder) => {
    const onPending = (s) => { s.loading = true; s.error = null; };
    const onFulfilled = (s, a) => { s.loading = false; s.currentVendor = a.payload; };
    const onRejected = (s, a) => { s.loading = false; s.error = a.payload; };
    builder
      .addCase(registerVendor.pending, onPending).addCase(registerVendor.fulfilled, onFulfilled).addCase(registerVendor.rejected, onRejected)
      .addCase(signInVendor.pending, onPending).addCase(signInVendor.fulfilled, onFulfilled).addCase(signInVendor.rejected, onRejected)
      .addCase(loadVendorProfile.pending, onPending).addCase(loadVendorProfile.fulfilled, onFulfilled).addCase(loadVendorProfile.rejected, onRejected);
  },
});

export const { signOut, dismissError } = vendorAuthSlice.actions;
export default vendorAuthSlice.reducer;
