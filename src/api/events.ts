import { api } from './client';
import { mockApi, isDemoMode } from './mockApi';
import { CalendarEvent, DateRange } from '@/types/event';

export interface EventsResponse {
  items: CalendarEvent[];
}

export const eventsApi = {
  // Get events within a date range
  list: async (params: DateRange): Promise<EventsResponse> => {
    if (isDemoMode()) {
      return mockApi.events.list(params);
    }
    
    const response = await api.get('/events', {
      params: {
        startDate: params.from,
        endDate: params.to,
      },
    });
    return { items: response.data };
  },

  // Create a new event
  create: async (event: Omit<CalendarEvent, 'id' | 'createdAt' | 'updatedAt'>): Promise<CalendarEvent> => {
    if (isDemoMode()) {
      return mockApi.events.create(event);
    }
    
    const response = await api.post('/events', event);
    return response.data;
  },

  // Update an existing event
  update: async (id: string, event: Partial<CalendarEvent>): Promise<CalendarEvent> => {
    if (isDemoMode()) {
      return mockApi.events.update(id, event);
    }
    
    const response = await api.patch(`/events/${id}`, event);
    return response.data;
  },

  // Delete an event
  delete: async (id: string): Promise<void> => {
    if (isDemoMode()) {
      return mockApi.events.delete(id);
    }
    
    await api.delete(`/events/${id}`);
  },
};