import axios from 'axios';

const API_BASE_URL = '/api'; // Handled by Vite Proxy locally, relative to domain on production

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add JWT token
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

// Response interceptor to handle token expiry / errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear storage and redirect on authorization failure
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login' && window.location.pathname !== '/' && window.location.pathname !== '/signup') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const authService = {
  signup: async (data: any) => {
    const response = await api.post('/signup', data);
    return response.data;
  },
  login: async (data: any) => {
    const response = await api.post('/login', data);
    return response.data;
  },
  getProfile: async () => {
    const response = await api.get('/profile');
    return response.data;
  },
  updateProfile: async (data: any) => {
    const response = await api.put('/profile', data);
    return response.data;
  },
  deleteAccount: async () => {
    const response = await api.delete('/profile');
    return response.data;
  }
};

export const resumeService = {
  upload: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post('/uploadResume', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
  getLatest: async () => {
    const response = await api.get('/resume/latest');
    return response.data;
  }
};

export const interviewService = {
  start: async (data: { company: string; role: string; difficulty: string; resumeId?: string }) => {
    const response = await api.post('/interview/start', data);
    return response.data;
  },
  getQuestion: async (interviewId: string) => {
    const response = await api.post('/generateQuestion', { interviewId });
    return response.data;
  },
  submitAnswer: async (data: { interviewId: string; questionId: string; answerText: string; timeTakenSeconds: number }) => {
    const response = await api.post('/submitAnswer', data);
    return response.data;
  },
  evaluateAnswer: async (data: { interviewId: string; questionId: string; answerText: string }) => {
    const response = await api.post('/evaluateAnswer', data);
    return response.data;
  },
  nextQuestion: async (interviewId: string) => {
    const response = await api.post('/nextQuestion', { interviewId });
    return response.data;
  },
  getHistory: async () => {
    const response = await api.get('/history');
    return response.data;
  },
  getReport: async (reportId: string) => {
    const response = await api.get(`/report?reportId=${reportId}`);
    return response.data;
  },
  exportPdfUrl: (reportId: string) => {
    const token = localStorage.getItem('token');
    return `${API_BASE_URL}/report/pdf?reportId=${reportId}&token=${token || ''}`;
  },
  toggleRoadmapDay: async (reportId: string, dayIndex: number) => {
    const response = await api.put(`/report/roadmap`, { reportId, dayIndex });
    return response.data;
  }
};

export default api;
