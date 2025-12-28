import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Contact API
export const contactsApi = {
    getAll: (type?: 'LEAD' | 'PATIENT') =>
        api.get(`/contacts${type ? `?type=${type}` : ''}`),

    getById: (id: number) =>
        api.get(`/contacts/${id}`),

    addTag: (id: number, tag: string) =>
        api.post(`/contacts/${id}/tags`, { tag }),

    convertToPatient: (id: number) =>
        api.post(`/contacts/${id}/convert-to-patient`),
};

// Appointment API
export const appointmentsApi = {
    getTodaysAppointments: () =>
        api.get('/appointments/today'),

    getById: (id: number) =>
        api.get(`/appointments/${id}`),

    create: (data: {
        contactId: number;
        scheduledAt: string;
        duration?: number;
        doctorName?: string;
        serviceType?: string;
    }) =>
        api.post('/appointments', data),

    updateStatus: (id: number, status: string) =>
        api.put(`/appointments/${id}/status`, { status }),
};

// WhatsApp API
export const whatsappApi = {
    sendMessage: (to: string, text: string) =>
        api.post('/whatsapp/send', { to, text }),
};
