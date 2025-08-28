import { api } from './client';
import { mockApi, isDemoMode } from './mockApi';
import { GoogleIntegrationStatus, GoogleOAuthUrl, SyncResponse, DateRange } from '@/types/event';

export const googleApi = {
  // Check Google Calendar integration status
  getStatus: async (): Promise<GoogleIntegrationStatus> => {
    if (isDemoMode()) {
      return mockApi.google.getStatus();
    }
    
    const response = await api.get('/google-calendar/status');
    return response.data;
  },

  // Get Google OAuth URL for calendar access
  getOAuthUrl: async (): Promise<GoogleOAuthUrl> => {
    if (isDemoMode()) {
      return mockApi.google.getOAuthUrl();
    }
    
    const response = await api.get('/google-calendar/auth-url');
    return response.data;
  },

  // Sync from Google Calendar to local
  syncFromGoogle: async (userId: string, accessToken: string, params?: Partial<DateRange>): Promise<SyncResponse> => {
    if (isDemoMode()) {
      return mockApi.google.syncFromGoogle(params);
    }
    
    const response = await api.post('/google-calendar/sync-from-google', {
      accessToken,
      userId,
      timeMin: params?.from,
      timeMax: params?.to,
    });
    return response.data;
  },

  // Sync from local to Google Calendar
  syncToGoogle: async (eventId: string, accessToken: string): Promise<SyncResponse> => {
    if (isDemoMode()) {
      return mockApi.google.syncToGoogle();
    }
    
    const response = await api.post(`/google-calendar/sync-to-google/${eventId}`, {
      accessToken
    });
    return response.data;
  },

  // Handle OAuth callback
  handleCallback: async (code: string): Promise<any> => {
    if (isDemoMode()) {
      return { success: true, tokens: { access_token: 'demo-token' } };
    }
    
    const response = await api.post('/google-calendar/auth/callback', { code });
    return response.data;
  },
};