import axios from 'axios';

const apiBaseURL = import.meta.env.VITE_API_URL || 'http://localhost:8012/authservice';

const apiClient = axios.create({
  baseURL: apiBaseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Token = token;
  }
  return config;
});

export const eventService = {
  // Event CRUD
  getAllEvents: (params) => apiClient.get('/events', { params }),
  getEvent: (id) => apiClient.get(`/events/${id}`),
  createEvent: (eventData) => apiClient.post('/events', eventData),
  updateEvent: (id, eventData) => apiClient.put(`/events/${id}`, eventData),
  deleteEvent: (id) => apiClient.delete(`/events/${id}`),
  searchEvents: (query) => apiClient.get('/events', { params: { search: query } }),

  // Organizer events
  getMyEvents: () => apiClient.get('/my-events'),

  // Attendee management
  addAttendee: (eventId, userId) => apiClient.post(`/events/${eventId}/attendees`, { user_id: userId }),
  getAttendees: (eventId) => apiClient.get(`/events/${eventId}/attendees`),
  removeAttendee: (eventId, userId) => apiClient.delete(`/events/${eventId}/attendees/${userId}`),
  checkInAttendee: (eventId, userId) => apiClient.post(`/events/${eventId}/checkin/${userId}`),

  // Image upload
  uploadBanner: (eventId, file) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post(`/events/${eventId}/upload-banner`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  uploadImage: (eventId, file) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post(`/events/${eventId}/upload-image`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  getEventImages: (eventId, type) => apiClient.get(`/events/${eventId}/images`, { params: { type } }),

  // Categories
  getCategories: () => apiClient.get('/categories'),
  createCategory: (categoryData) => apiClient.post('/categories', categoryData),

  // Recurring events
  createRecurringEvents: (eventData) => apiClient.post('/events/recurring', eventData),

  // Statistics
  getEventStatistics: (eventId) => apiClient.get(`/events/${eventId}/statistics`),
  updateEventStatus: (eventId, status) => apiClient.put(`/events/${eventId}/status`, { status }),

  // Legacy compatibility
  registerForEvent: (eventId) => apiClient.post('/registrations', { event_id: eventId }),
  getMyRegistrations: () => apiClient.get('/registrations/my'),
  cancelRegistration: (eventId) => apiClient.delete(`/registrations/${eventId}`),
};

export default eventService;
