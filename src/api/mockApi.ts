import { CalendarEvent, DateRange, SyncResponse, GoogleIntegrationStatus, GoogleOAuthUrl } from '@/types/event';
import { v4 as uuidv4 } from 'uuid';

// Mock data storage
let mockEvents: CalendarEvent[] = [
  {
    id: uuidv4(),
    title: 'Team Standup',
    description: 'Daily team synchronization meeting',
    start: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // Tomorrow
    end: new Date(Date.now() + 24 * 60 * 60 * 1000 + 30 * 60 * 1000).toISOString(), // 30 mins later
    allDay: false,
    location: 'Conference Room A',
    source: 'local',
    status: 'confirmed',
    attendees: [{ email: 'alice@example.com', name: 'Alice Johnson' }],
    reminders: [{ minutes: 15, method: 'popup' }],
  },
  {
    id: uuidv4(),
    title: 'Project Presentation',
    description: 'Quarterly project review presentation',
    start: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(), // Day after tomorrow
    end: new Date(Date.now() + 48 * 60 * 60 * 1000 + 60 * 60 * 1000).toISOString(), // 1 hour later
    allDay: false,
    location: 'Main Auditorium',
    source: 'google',
    status: 'confirmed',
    googleEventId: 'google-event-123',
    attendees: [
      { email: 'bob@example.com', name: 'Bob Smith' },
      { email: 'carol@example.com', name: 'Carol Davis' },
    ],
    reminders: [{ minutes: 30, method: 'email' }],
  },
  {
    id: uuidv4(),
    title: 'All Day Conference',
    description: 'Annual tech conference',
    start: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // Next week
    end: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    allDay: true,
    location: 'Convention Center',
    source: 'local',
    status: 'confirmed',
  },
];

// Simulate API delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const mockApi = {
  // Events API
  events: {
    list: async (params: DateRange): Promise<{ items: CalendarEvent[] }> => {
      await delay(500); // Simulate network delay
      
      const startDate = new Date(params.from);
      const endDate = new Date(params.to);
      
      const filteredEvents = mockEvents.filter(event => {
        const eventStart = new Date(event.start);
        return eventStart >= startDate && eventStart <= endDate;
      });
      
      console.log(`Mock API: Returning ${filteredEvents.length} events for range ${params.from} to ${params.to}`);
      return { items: filteredEvents };
    },

    create: async (event: Omit<CalendarEvent, 'id' | 'createdAt' | 'updatedAt'>): Promise<CalendarEvent> => {
      await delay(300);
      
      const newEvent: CalendarEvent = {
        ...event,
        id: uuidv4(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      mockEvents.push(newEvent);
      console.log('Mock API: Created event', newEvent);
      return newEvent;
    },

    update: async (id: string, updates: Partial<CalendarEvent>): Promise<CalendarEvent> => {
      await delay(300);
      
      const eventIndex = mockEvents.findIndex(e => e.id === id);
      if (eventIndex === -1) {
        throw new Error('Event not found');
      }
      
      const updatedEvent = {
        ...mockEvents[eventIndex],
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      
      mockEvents[eventIndex] = updatedEvent;
      console.log('Mock API: Updated event', updatedEvent);
      return updatedEvent;
    },

    delete: async (id: string): Promise<void> => {
      await delay(200);
      
      const eventIndex = mockEvents.findIndex(e => e.id === id);
      if (eventIndex === -1) {
        throw new Error('Event not found');
      }
      
      mockEvents.splice(eventIndex, 1);
      console.log('Mock API: Deleted event', id);
    },
  },

  // Google Integration API
  google: {
    getStatus: async (): Promise<GoogleIntegrationStatus> => {
      await delay(200);
      console.log('Mock API: Google integration status - connected: false');
      return { connected: false };
    },

    getOAuthUrl: async (): Promise<GoogleOAuthUrl> => {
      await delay(300);
      const mockUrl = 'https://accounts.google.com/oauth/authorize?mock=true';
      console.log('Mock API: Google OAuth URL', mockUrl);
      return { url: mockUrl };
    },

    syncFromGoogle: async (params?: Partial<DateRange>): Promise<SyncResponse> => {
      await delay(1000); // Longer delay to simulate sync
      
      // Add some mock Google events
      const googleEvent: CalendarEvent = {
        id: uuidv4(),
        title: 'Synced from Google Calendar',
        description: 'This event was synced from Google Calendar (mock)',
        start: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
        end: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000 + 60 * 60 * 1000).toISOString(),
        source: 'google',
        googleEventId: `google-sync-${Date.now()}`,
        status: 'confirmed',
      };
      
      mockEvents.push(googleEvent);
      
      const pulled = 1;
      console.log(`Mock API: Synced ${pulled} events from Google Calendar`);
      return { 
        message: `Successfully synced ${pulled} event(s) from Google Calendar`,
        pulled 
      };
    },

    syncToGoogle: async (params?: Partial<DateRange>): Promise<SyncResponse> => {
      await delay(1000);
      
      const localEvents = mockEvents.filter(e => e.source === 'local');
      const pushed = localEvents.length;
      
      console.log(`Mock API: Synced ${pushed} events to Google Calendar`);
      return { 
        message: `Successfully synced ${pushed} event(s) to Google Calendar`,
        pushed 
      };
    },
  },
};

// Check if we're in demo mode
export const isDemoMode = (): boolean => {
  // Simple check - in a real app you might check the auth state
  return localStorage.getItem('demo-mode') === 'true' || 
         window.location.search.includes('demo=true');
};

// Set demo mode
export const setDemoMode = (enabled: boolean): void => {
  if (enabled) {
    localStorage.setItem('demo-mode', 'true');
  } else {
    localStorage.removeItem('demo-mode');
  }
};