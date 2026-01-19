import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Handle auth errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Auth API
export const authApi = {
    login: async (email: string, password: string) => {
        const formData = new FormData();
        formData.append('username', email);
        formData.append('password', password);
        const response = await api.post('/api/v1/auth/login', formData, {
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        });
        return response.data;
    },
    register: async (data: { email: string; password: string; full_name: string; phone?: string }) => {
        const response = await api.post('/api/v1/auth/register', data);
        return response.data;
    },
};

// User API
export const userApi = {
    me: async () => {
        const response = await api.get('/api/v1/users/me');
        return response.data;
    },
    update: async (data: Record<string, unknown>) => {
        const response = await api.put('/api/v1/users/me', data);
        return response.data;
    },
    updatePassword: async (currentPassword: string, newPassword: string) => {
        const response = await api.put('/api/v1/users/password', {
            current_password: currentPassword,
            new_password: newPassword,
        });
        return response.data;
    },
};

// Dashboard API
export const dashboardApi = {
    getStats: async () => {
        const response = await api.get('/api/v1/dashboard/stats');
        return response.data;
    },
    getChartData: async () => {
        const response = await api.get('/api/v1/dashboard/chart-data');
        return response.data;
    },
};

// Reminders API
export const remindersApi = {
    list: async (params?: { page?: number; per_page?: number; status?: string; date_from?: string; date_to?: string }) => {
        const response = await api.get('/api/v1/reminders', { params });
        return response.data;
    },
    get: async (id: string) => {
        const response = await api.get(`/api/v1/reminders/${id}`);
        return response.data;
    },
    create: async (data: Record<string, unknown>) => {
        const response = await api.post('/api/v1/reminders', data);
        return response.data;
    },
    update: async (id: string, data: Record<string, unknown>) => {
        const response = await api.put(`/api/v1/reminders/${id}`, data);
        return response.data;
    },
    delete: async (id: string) => {
        await api.delete(`/api/v1/reminders/${id}`);
    },
    complete: async (id: string) => {
        const response = await api.post(`/api/v1/reminders/${id}/complete`);
        return response.data;
    },
};

// Tickets API
export const ticketsApi = {
    list: async (params?: { page?: number; per_page?: number; status?: string }) => {
        const response = await api.get('/api/v1/tickets', { params });
        return response.data;
    },
    get: async (id: string) => {
        const response = await api.get(`/api/v1/tickets/${id}`);
        return response.data;
    },
    create: async (data: Record<string, unknown>) => {
        const response = await api.post('/api/v1/tickets', data);
        return response.data;
    },
    update: async (id: string, data: Record<string, unknown>) => {
        const response = await api.put(`/api/v1/tickets/${id}`, data);
        return response.data;
    },
    delete: async (id: string) => {
        await api.delete(`/api/v1/tickets/${id}`);
    },
};

// WhatsApp API
export const whatsappApi = {
    getStatus: async () => {
        const response = await api.get('/api/v1/whatsapp/status');
        return response.data;
    },
    connect: async () => {
        const response = await api.post('/api/v1/whatsapp/connect');
        return response.data;
    },
    disconnect: async () => {
        const response = await api.post('/api/v1/whatsapp/disconnect');
        return response.data;
    },
};

// Bulk Messages API
export const messagesApi = {
    list: async (params?: { page?: number; per_page?: number; status?: string }) => {
        const response = await api.get('/api/v1/messages', { params });
        return response.data;
    },
    get: async (id: string) => {
        const response = await api.get(`/api/v1/messages/${id}`);
        return response.data;
    },
    create: async (data: Record<string, unknown>) => {
        const response = await api.post('/api/v1/messages', data);
        return response.data;
    },
    update: async (id: string, data: Record<string, unknown>) => {
        const response = await api.put(`/api/v1/messages/${id}`, data);
        return response.data;
    },
    delete: async (id: string) => {
        await api.delete(`/api/v1/messages/${id}`);
    },
    send: async (id: string) => {
        const response = await api.post(`/api/v1/messages/${id}/send`);
        return response.data;
    },
};

// Templates API
export const templatesApi = {
    list: async () => {
        const response = await api.get('/api/v1/templates');
        return response.data;
    },
    get: async (id: string) => {
        const response = await api.get(`/api/v1/templates/${id}`);
        return response.data;
    },
    create: async (data: Record<string, unknown>) => {
        const response = await api.post('/api/v1/templates', data);
        return response.data;
    },
    update: async (id: string, data: Record<string, unknown>) => {
        const response = await api.put(`/api/v1/templates/${id}`, data);
        return response.data;
    },
    delete: async (id: string) => {
        await api.delete(`/api/v1/templates/${id}`);
    },
};

// Subscription API
export const subscriptionApi = {
    getCurrent: async () => {
        const response = await api.get('/api/v1/subscriptions/current');
        return response.data;
    },
};
