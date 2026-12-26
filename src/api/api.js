// src/api/api.js

import axios from 'axios'; // makes HTTP requests
import { auth } from '../firebase';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL; // set base url (this can change based on deployment mode)

const apiClient = axios.create({ baseURL: API_BASE_URL });

export const addFirebaseAuthHeader = async (config) => {
  const user = auth?.currentUser;

  if (user) {
    config.headers.Authorization = `Bearer ${await user.getIdToken()}`;
  }

  return config;
};

apiClient.interceptors.request.use(addFirebaseAuthHeader);

export const fetchRoutes = (query, { page, signal } = {}) =>
  apiClient.get('/api/routes/search', {
    params: { query, ...(page === undefined ? {} : { page }) },
    signal,
  });

export const fetchRouteDetails = (id, { signal } = {}) =>
  apiClient.get(`/api/routes/${id}`, { signal });

export const fetchCurrentAccount = () => apiClient.get('/api/auth/me');
