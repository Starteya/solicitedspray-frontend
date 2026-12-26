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

export const validateRouteResponse = (response) => {
  if (!Array.isArray(response.data?.routes)) {
    throw new Error('The route search service returned an invalid response.');
  }
  return response;
};

export const fetchRoutes = (query, { page, signal } = {}) =>
  apiClient.get('/api/routes/search', {
    params: { query, ...(page === undefined ? {} : { page }) },
    signal,
  }).then(validateRouteResponse);

export const fetchRouteDetails = (id, { signal } = {}) =>
  apiClient.get(`/api/routes/${id}`, { signal });

export const fetchCurrentAccount = () => apiClient.get('/api/auth/me');
