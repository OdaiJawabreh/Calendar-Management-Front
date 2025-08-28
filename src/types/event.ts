export type EventSource = 'local' | 'google';

export interface CalendarEvent {
  id: string;                    // local UUID (frontend/back‑end id)
  title: string;
  description?: string;
  start: string;                 // ISO 8601
  end: string;                   // ISO 8601
  allDay?: boolean;
  location?: string;
  attendees?: { email: string; name?: string }[];
  reminders?: { minutes: number; method?: 'popup' | 'email' }[];
  source: EventSource;
  calendarId?: string;           // Google calendar id when source==='google'
  googleEventId?: string;        // Google event id if synced
  status?: 'confirmed' | 'tentative' | 'cancelled';
  createdAt?: string;
  updatedAt?: string;
}

export interface EventFormData {
  title: string;
  description?: string;
  start: Date;
  end: Date;
  allDay?: boolean;
  location?: string;
  attendees?: { email: string; name?: string }[];
  reminders?: { minutes: number; method?: 'popup' | 'email' }[];
  source: EventSource;
}

export interface DateRange {
  from: string;
  to: string;
}

export interface SyncResponse {
  message: string;
  events?: CalendarEvent[];
  pulled?: number;
  pushed?: number;
  googleEventId?: string;
}

export interface GoogleIntegrationStatus {
  connected: boolean;
}

export interface GoogleOAuthUrl {
  url: string;
}