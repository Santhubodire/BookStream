import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token expiration
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/auth';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (userData) => api.post('/auth/login', userData),
  getMe: () => api.get('/auth/me'),
};

// Books API
export const booksAPI = {
  getBooks: (params) => api.get('/books', { params }),
  getBookById: (id) => api.get(`/books/${id}`),
  downloadBook: (id) => api.get(`/books/${id}/download`, { responseType: 'blob' }),
  uploadBook: (formData) => api.post('/books', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  deleteBook: (id) => api.delete(`/books/${id}`),
};

// Ratings API
export const ratingsAPI = {
  rateBook: (data) => api.post('/ratings', data),
  getUserRating: (bookId) => api.get(`/ratings/${bookId}`),
  deleteRating: (bookId) => api.delete(`/ratings/${bookId}`),
};

// Bookmarks API
export const bookmarksAPI = {
  addBookmark: (data) => api.post('/bookmarks', data),
  getBookmarks: () => api.get('/bookmarks'),
  getBookmarksByBook: (bookId) => api.get(`/bookmarks/${bookId}`),
  deleteBookmark: (id) => api.delete(`/bookmarks/${id}`),
  deleteBookmarkByPage: (bookId, pageNumber) => api.delete(`/bookmarks/${bookId}/${pageNumber}`),
};

export default api;
