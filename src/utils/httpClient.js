import axios from 'axios';
import { store } from '../app/vendorStore';

const httpClient = axios.create({
  baseURL: 'https://zomato-clone-api-5e4m.onrender.com/api',
});

httpClient.interceptors.request.use((config) => {
  const authToken = store.getState().vendor?.currentVendor?.token || '';
  if (authToken) config.headers.Authorization = `Bearer ${authToken}`;
  return config;
});

export default httpClient;
