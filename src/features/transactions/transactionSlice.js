import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/httpClient';

export const loadTransactions = createAsyncThunk('transactions/load', async (params = {}, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/orders', { params });
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to load transactions');
  }
});

export const advanceOrderStatus = createAsyncThunk('transactions/advance', async ({ id, status }, { rejectWithValue }) => {
  try {
    const { data } = await api.put(`/orders/${id}/status`, { status });
    return data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to update status');
  }
});

const transactionSlice = createSlice({
  name: 'transactions',
  initialState: { items: [], total: 0, pages: 1, loading: false, error: null },
  reducers: { clearTxError(s) { s.error = null; } },
  extraReducers: (b) => {
    b
      .addCase(loadTransactions.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(loadTransactions.fulfilled, (s, { payload }) => { s.loading = false; s.items = payload.data; s.total = payload.total; s.pages = payload.pages; })
      .addCase(loadTransactions.rejected, (s, { payload }) => { s.loading = false; s.error = payload; })
      .addCase(advanceOrderStatus.fulfilled, (s, { payload }) => {
        const idx = s.items.findIndex((o) => o._id === payload._id);
        if (idx !== -1) s.items[idx] = payload;
      });
  },
});

export const { clearTxError } = transactionSlice.actions;
export default transactionSlice.reducer;
