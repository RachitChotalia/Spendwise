import axios from 'axios';

export const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // For HTTPOnly cookies
});

// Add a request interceptor
api.interceptors.request.use(
  (config) => {
    // We don't need to manually attach JWT if it's stored in an HttpOnly cookie
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add a response interceptor
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // If the error status is 401 and there is no originalRequest._retry flag,
    // it means the token has expired and we need to refresh it
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        // Assume you have an endpoint for refreshing tokens
        // await axios.post('/api/auth/refresh', {}, { withCredentials: true });
        // return api(originalRequest);
        
        // For now, redirect to login if unauthorized
        if (window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
      } catch (err) {
        return Promise.reject(err);
      }
    }
    return Promise.reject(error);
  }
);
