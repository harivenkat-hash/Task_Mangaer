import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

const TOKEN_KEY = 'notenest_token';
export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (t) => localStorage.setItem(TOKEN_KEY, t);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// AuthContext registers a handler so an expired token logs the user out.
let onUnauthorized = null;
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn; };

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const isAuthCall = err.config?.url?.startsWith('/auth/login') || err.config?.url?.startsWith('/auth/register');
    if (err.response?.status === 401 && !isAuthCall && onUnauthorized) onUnauthorized();
    return Promise.reject(err);
  }
);

export const errMsg = (err) =>
  err.response?.data?.message ||
  (err.request ? 'Cannot reach the server. Please try again.' : 'Something went wrong');

// ---- auth ----
export const registerUser = (data) => api.post('/auth/register', data);
export const loginUser = (data) => api.post('/auth/login', data);
export const fetchMe = () => api.get('/auth/me');

// ---- notes ----
export const fetchNotes = (params) => api.get('/notes', { params });
export const fetchMyUploads = () => api.get('/notes/my-uploads');
export const uploadNote = (formData) => api.post('/notes', formData);
export const updateNote = (id, data) => api.put(`/notes/${id}`, data);
export const deleteNote = (id) => api.delete(`/notes/${id}`);

// Files need the Authorization header, so they are fetched as blobs.
export const downloadNote = async (note) => {
  const res = await api.get(`/notes/${note._id}/download`, { responseType: 'blob' });
  const url = URL.createObjectURL(res.data);
  const a = document.createElement('a');
  a.href = url;
  a.download = note.fileName || 'note.pdf';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
};

export const viewNote = async (note) => {
  const win = window.open('', '_blank'); // open synchronously to avoid popup blockers
  try {
    const res = await api.get(`/notes/${note._id}/download`, {
      params: { inline: true },
      responseType: 'blob',
    });
    const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
    if (win) win.location.href = url;
    else window.location.href = url;
  } catch (err) {
    if (win) win.close();
    throw err;
  }
};

export default api;
