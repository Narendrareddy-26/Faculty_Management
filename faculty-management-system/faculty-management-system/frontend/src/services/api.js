import axios from 'axios';

const API_BASE_URL = 'http://localhost:8081/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add JWT token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const loginUser = (username, password) => {
  return api.post('/auth/login', { username, password });
};

// Faculty APIs
export const getFacultyProfile = (userId) => {
  return api.get(`/faculty/profile/${userId}`);
};

export const getFacultyById = (facultyId) => {
  return api.get(`/faculty/${facultyId}`);
};

export const getAllFaculty = () => {
  return api.get('/faculty/all');
};

// Timetable APIs
export const getTimetableByFaculty = (facultyId) => {
  return api.get(`/timetable/${facultyId}`);
};

export const getTimetableByDay = (facultyId, dayOfWeek) => {
  return api.get(`/timetable/${facultyId}/${dayOfWeek}`);
};

export const addTimetable = (data) => {
  return api.post('/timetable/add', data);
};

export const deleteTimetable = (timetableId) => {
  return api.delete(`/timetable/${timetableId}`);
};

// Teaching Log APIs
export const addTeachingLog = (data) => {
  return api.post('/teaching-log/add', data);
};

export const updateTeachingLog = (logId, data) => {
  return api.put(`/teaching-log/update/${logId}`, data);
};

export const getTeachingLogsByFaculty = (facultyId) => {
  return api.get(`/teaching-log/${facultyId}`);
};

export const getTeachingLogsByDate = (facultyId, date) => {
  return api.get(`/teaching-log/${facultyId}/${date}`);
};

export const deleteTeachingLog = (logId) => {
  return api.delete(`/teaching-log/${logId}`);
};

export default api;
