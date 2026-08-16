import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('token');
      if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);
export interface Paper {
  id: number;
  title: string;
  abstract: string | null;
  authors: string | null;
  file_url: string;
  processing_status: string;
  uploaded_at: string;
}

export const paperService = {
  upload: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post('/papers/upload/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },
  getAll: async (): Promise<Paper[]> => {
    const response = await api.get('/papers/');
    return response.data;
  },
  getOne: async (id: number): Promise<Paper> => {
    const response = await api.get(`/papers/${id}/`);
    return response.data;
  },
  delete: async (id: number) => {
    await api.delete(`/papers/${id}/`);
  }
};

export const researchService = {
  summarize: async (paperId: number) => {
    const response = await api.post(`/papers/${paperId}/summarize/`);
    return response.data;
  },
  compare: async (paperIds: number[]) => {
    const response = await api.post('/research/compare/', { paper_ids: paperIds });
    return response.data;
  },
  getLimitations: async (paperIds: number[]) => {
    const response = await api.post('/research/limitations/', { paper_ids: paperIds });
    return response.data;
  },
  getGaps: async (paperIds: number[]) => {
    const response = await api.post('/research/gaps/', { paper_ids: paperIds });
    return response.data;
  }
};

export const chatService = {
  sendMessage: async (message: string, conversationId?: number, paperIds?: number[]) => {
    const payload: any = { message };
    if (conversationId) payload.conversation_id = conversationId;
    if (paperIds && paperIds.length > 0) payload.paper_ids = paperIds;
    
    const response = await api.post('/chat/', payload);
    return response.data;
  },
  getConversations: async () => {
    const response = await api.get('/conversations/');
    return response.data;
  },
  getConversation: async (id: number) => {
    const response = await api.get(`/conversations/${id}/`);
    return response.data;
  },
  deleteConversation: async (id: number) => {
    await api.delete(`/conversations/${id}/`);
  }
};
export const authService = {
  login: async (credentials: any) => {
    const response = await api.post('/auth/login/', credentials);
    if (response.data.access) {
      localStorage.setItem('token', response.data.access);
    }
    return response.data;
  },
  register: async (credentials: any) => {
    const response = await api.post('/auth/register/', credentials);
    return response.data;
  },
  deleteAccount: async () => {
    try {
      await api.delete('/auth/delete-account/');
    } catch (err) {
      console.error('Failed to delete account', err);
    }
  },
  logout: () => {
    localStorage.removeItem('token');
    window.location.href = '/login';
  }
};
export default api;
