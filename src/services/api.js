import axios from 'axios';

const API_BASE = '/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.clear();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
};

export const facultyAPI = {
  getTimetable: () => api.get('/faculty/timetable'),
  getFreePeriods: () => api.get('/faculty/free-periods'),
  getLogs: () => api.get('/faculty/logs'),
  getLogsByDate: (date) => api.get(`/faculty/logs/date?date=${date}`),
  getLogsByWeek: (start, end) => api.get(`/faculty/logs/week?startDate=${start}&endDate=${end}`),
  addLog: (data) => api.post('/faculty/logs', data),
  updateLog: (id, data) => api.put(`/faculty/logs/${id}`, data),
};

export const hodAPI = {
  getFaculties: () => api.get('/hod/faculties'),
  getFacultyById: (id) => api.get(`/hod/faculties/${id}`),
  createFaculty: (data) => api.post('/hod/faculties', data),
  updateFaculty: (id, data) => api.put(`/hod/faculties/${id}`, data),
  deleteFaculty: (id) => api.delete(`/hod/faculties/${id}`),
  getSubjects: () => api.get('/hod/subjects'),
  createSubject: (data) => api.post('/hod/subjects', data),
  assignFaculty: (subjectId, facultyId) => api.put(`/hod/subjects/${subjectId}/assign/${facultyId}`),
  getAllTimetables: () => api.get('/hod/timetable'),
  getTimetableByFaculty: (id) => api.get(`/hod/timetable/faculty/${id}`),
  createTimetableEntry: (data) => api.post('/hod/timetable', data),
  updateTimetableEntry: (id, data) => api.put(`/hod/timetable/${id}`, data),
  deleteTimetableEntry: (id) => api.delete(`/hod/timetable/${id}`),
  getLogsByFaculty: (id) => api.get(`/hod/logs/faculty/${id}`),
  getDailyReport: (date) => api.get(`/hod/reports/daily?date=${date}`),
  getWeeklyReport: (start, end) => api.get(`/hod/reports/weekly?startDate=${start}&endDate=${end}`),
};

export default api;
