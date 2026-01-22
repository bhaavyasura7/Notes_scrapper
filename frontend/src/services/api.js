import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:5000',
});

export const getNotes = () => api.get('/api/notes');
export const createNote = (data) => api.post('/api/notes', data); // Handles both initial scrape and scraping
export const updateNote = (id, data) => api.put(`/api/notes/${id}`, data);
export const deleteNote = (id) => api.delete(`/api/notes/${id}`);
export const toggleFavorite = (id, isFavorite) => api.patch(`/api/notes/${id}/favorite`, { favorite: isFavorite });

export const getCategories = () => api.get('/api/categories');
export const createCategory = (name) => api.post('/api/categories', { name });
export const updateCategory = (id, data) => api.put(`/api/categories/${id}`, data);
export const deleteCategory = (id) => api.delete(`/api/categories/${id}`);

export const uploadImage = (formData) => api.post('/api/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
});
export const deleteImage = (filename) => api.delete(`/api/upload/image/${filename}`);
export const deleteNoteImage = (noteId, imageId) => api.delete(`/api/notes/${noteId}/images/${imageId}`); // Remove image from note

export default api;
