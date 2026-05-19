import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/httpClient';

export const loadCatalog = createAsyncThunk('catalog/load', async (params = {}, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/foods', { params });
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to load catalog');
  }
});

export const createMenuItem = createAsyncThunk('catalog/create', async (formData, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/foods', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
    return data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to create item');
  }
});

export const editMenuItem = createAsyncThunk('catalog/edit', async ({ id, formData }, { rejectWithValue }) => {
  try {
    const { data } = await api.put(`/foods/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
    return data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to update item');
  }
});

export const removeMenuItem = createAsyncThunk('catalog/remove', async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/foods/${id}`);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to remove item');
  }
});

const catalogSlice = createSlice({
  name: 'catalog',
  initialState: { items: [], total: 0, loading: false, error: null },
  reducers: { clearCatalogError(s) { s.error = null; } },
  extraReducers: (b) => {
    b
      .addCase(loadCatalog.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(loadCatalog.fulfilled, (s, { payload }) => { s.loading = false; s.items = payload.data; s.total = payload.count; })
      .addCase(loadCatalog.rejected, (s, { payload }) => { s.loading = false; s.error = payload; })
      .addCase(createMenuItem.fulfilled, (s, { payload }) => { s.items.unshift(payload); s.total += 1; })
      .addCase(editMenuItem.fulfilled, (s, { payload }) => {
        const idx = s.items.findIndex((f) => f._id === payload._id);
        if (idx !== -1) s.items[idx] = payload;
      })
      .addCase(removeMenuItem.fulfilled, (s, { payload }) => { s.items = s.items.filter((f) => f._id !== payload); s.total -= 1; });
  },
});

export const { clearCatalogError } = catalogSlice.actions;
export default catalogSlice.reducer;
