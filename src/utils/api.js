import axios from 'axios';

const envOrigin = (import.meta.env.VITE_BACKEND_URL || '').trim().replace(/\/+$/, '');

/**
 * Dev (Vite :5173): use relative /api so the Vite proxy reaches the backend.
 * Production (same host): use window.location.origin.
 * Split setup: set VITE_BACKEND_URL to the API host.
 */
export const getBackendOrigin = () => {
  if (envOrigin) return envOrigin;
  if (import.meta.env.DEV) return '';
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return '';
};

const api = axios.create({
  baseURL: getBackendOrigin() ? `${getBackendOrigin()}/api` : '/api',
  timeout: 30000,
  withCredentials: true,
});

export const resolveBackendAssetUrl = (assetPath = '', cacheBust = '') => {
  if (!assetPath) return '';
  const origin = getBackendOrigin();
  const base =
    assetPath.startsWith('http://') || assetPath.startsWith('https://')
      ? assetPath
      : origin
        ? `${origin}${assetPath}`
        : assetPath;
  if (!cacheBust) return base;
  const separator = base.includes('?') ? '&' : '?';
  return `${base}${separator}v=${encodeURIComponent(cacheBust)}`;
};

const isPublicAuthRequest = (url = '') =>
  /(^|\/)auth\/(login|register)($|\?)/.test(url);

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token && !isPublicAuthRequest(config.url || '')) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    if (config.data instanceof FormData && config.headers) {
      delete config.headers['Content-Type'];
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const isMultipart = originalRequest?.data instanceof FormData;
    const url = originalRequest?.url || '';
    const isAuthRoute = isPublicAuthRequest(url);

    if (
      error.response?.status === 401 &&
      !originalRequest?._retry &&
      !url.includes('auth/refresh-token') &&
      !isMultipart &&
      !isAuthRoute
    ) {
      originalRequest._retry = true;
      try {
        const refreshRes = await api.post('/auth/refresh-token');
        const newToken = refreshRes?.data?.token;
        if (!newToken) throw new Error('No access token in refresh response');
        localStorage.setItem('token', newToken);
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        localStorage.removeItem('token');
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);

export default api;
