import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000/api';

// Create axios instance with base configuration
const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add token to requests if it exists
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        // Always add Bearer prefix for Authorization header
        config.headers.Authorization = `Bearer ${token}`;
        console.log('Token found and added to request:', config.headers.Authorization);
    } else {
        console.warn('No token found in localStorage');
    }
    return config;
}, (error) => {
    console.error('Request interceptor error:', error);
    return Promise.reject(error);
});

// Add response interceptor for debugging
api.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        if (error.response?.status === 401) {
            console.error('Unauthorized error:', error.response?.data);
            // Don't remove token here, let the component handle authentication 
        }
        return Promise.reject(error);
    }
);

// Cache utilities
const CACHE_KEY = 'tickets_cache';
const CACHE_EXPIRY = 5 * 60 * 1000; // 5 minutes in milliseconds

const getFromCache = (key) => {
    const cached = localStorage.getItem(key);
    if (!cached) return null;

    const { data, timestamp } = JSON.parse(cached);
    if (Date.now() - timestamp > CACHE_EXPIRY) {
        localStorage.removeItem(key);
        return null;
    }
    return data;
};

const setInCache = (key, data) => {
    const cacheData = {
        data,
        timestamp: Date.now()
    };
    localStorage.setItem(key, JSON.stringify(cacheData));
};

// Auth APIs
export const authAPI = {
    signup: (data) => api.post('/auth/signup', data),
    login: (data) => api.post('/auth/login', data),
    sendOTP: (data) => api.post('/auth/send-otp', data),
    verifyOTP: (data) => api.post('/auth/verify-otp', data),
    logout: () => api.post('/auth/logout'),
    getUserById: (id) => api.get(`/auth/user/${id}`),
};

// Ticket APIs
export const ticketAPI = {
    addTicket: async (data) => {
        const response = await api.post('/train-tickets/add', data);
        // Invalidate cache after adding new ticket
        localStorage.removeItem(CACHE_KEY);
        return response;
    },
    editTicket: async (id, data) => {
        const response = await api.put(`/train-tickets/${id}`, data);
        // Invalidate cache after editing
        localStorage.removeItem(CACHE_KEY);
        return response;
    },
    deleteTicket: async (id) => {
        const response = await api.delete(`/train-tickets/${id}`);
        // Invalidate cache after deleting
        localStorage.removeItem(CACHE_KEY);
        return response;
    },
    getTickets: async () => {
        // Try to get from cache first
        const cachedTickets = getFromCache(CACHE_KEY);
        if (cachedTickets) {
            console.log('Returning tickets from cache');
            return { data: { tickets: cachedTickets } };
        }

        // If not in cache or expired, fetch from API
        const response = await api.get('/train-tickets');
        // Store in cache
        setInCache(CACHE_KEY, response.data.tickets);
        return response;
    },
    getTicketById: async (id) => {
        // Try to get from cache first
        const cachedTickets = getFromCache(CACHE_KEY);
        if (cachedTickets) {
            const cachedTicket = cachedTickets.find(t => t.id === id);
            if (cachedTicket) {
                console.log('Returning ticket from cache');
                return { data: { ticket: cachedTicket } };
            }
        }

        // If not in cache or expired, fetch from API
        const response = await api.get(`/train-tickets/${id}`);
        return response;
    },
};
