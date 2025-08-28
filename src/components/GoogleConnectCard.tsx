import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Button,
  Box,
  Chip,
  Alert,
  Snackbar,
} from '@mui/material';
import {
  Google as GoogleIcon,
  CheckCircle as CheckCircleIcon,
  Sync as SyncIcon,
  CloudSync as CloudSyncIcon,
  Logout as LogoutIcon,
} from '@mui/icons-material';
import { useGoogleStatus, useGoogleOAuthUrl, useSyncFromGoogle, useSyncToGoogle } from '@/features/events/useSync';
import { useGoogleAuth } from '@/hooks/useGoogleAuth';
import { DateRange } from '@/types/event';
import { useQueryClient } from '@tanstack/react-query';
import { env } from '@/config/env';

interface GoogleConnectCardProps {
  currentDateRange: DateRange;
}

const GoogleConnectCard: React.FC<GoogleConnectCardProps> = ({ currentDateRange }) => {
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' | 'info' | 'warning' }>({
    open: false,
    message: '',
    severity: 'success',
  });

  const { data: googleStatus, isLoading } = useGoogleStatus();
  const googleAuth = useGoogleAuth();
  const getOAuthUrl = useGoogleOAuthUrl();
  const syncFromGoogle = useSyncFromGoogle();
  const syncToGoogle = useSyncToGoogle();
  const queryClient = useQueryClient();

  // Show auth success/error messages
  useEffect(() => {
    if (googleAuth.error) {
      setSnackbar({
        open: true,
        message: googleAuth.error,
        severity: 'error',
      });
    } else if (googleAuth.isAuthenticated && googleAuth.accessToken) {
      setSnackbar({
        open: true,
        message: 'Successfully connected to Google Calendar!',
        severity: 'success',
      });
    }
  }, [googleAuth.error, googleAuth.isAuthenticated]);

  const handleConnect = async () => {
    try {
      // Check if we're in demo mode and warn the user
      const isDemoMode = localStorage.getItem('demo-mode') === 'true' ||
        window.location.search.includes('demo=true');

      if (isDemoMode) {
        setSnackbar({
          open: true,
          message: 'Demo mode detected. To connect to real Google Calendar, please sign out and sign in with Firebase Auth instead of demo mode.',
          severity: 'warning',
        });
        return;
      }

      const result = await getOAuthUrl.mutateAsync();
      console.log('OAuth URL received:', result);

      // Redirect to Google OAuth in the same window
      window.location.href = result.url;
    } catch (error) {
      console.error('Failed to get Google OAuth URL:', error);
      setSnackbar({
        open: true,
        message: 'Failed to get Google OAuth URL',
        severity: 'error',
      });
    }
  };

  const handleSyncFromGoogle = async () => {
    if (!googleAuth.accessToken) {
      setSnackbar({
        open: true,
        message: 'No access token available. Please reconnect.',
        severity: 'error',
      });
      return;
    }

    try {
      const result = await syncFromGoogle.mutateAsync({
        userId: 'default-user',
        accessToken: googleAuth.accessToken,
        from: currentDateRange.from,
        to: currentDateRange.to,
      });
      console.log("odai");
      console.log(result);
      
      // Force refresh the events query to ensure calendar updates
      await queryClient.invalidateQueries({ 
        queryKey: ['events'], 
        exact: false,
        refetchType: 'active'
      });
      
      setSnackbar({
        open: true,
        message: `Pulled ${result.events?.length || 0} events from Google Calendar`,
        severity: 'success',
      });
    } catch (error: any) {
      // Check if it's a 401 unauthorized error (token expired)
      if (error?.response?.status === 401 || error?.status === 401) {
        googleAuth.handleTokenExpired();
        setSnackbar({
          open: true,
          message: 'Google access token expired. Please reconnect to Google Calendar.',
          severity: 'error',
        });
      } else {
        setSnackbar({
          open: true,
          message: 'Failed to sync from Google Calendar',
          severity: 'error',
        });
      }
    }
  };

  const handleSyncToGoogle = async () => {
    if (!googleAuth.accessToken) {
      setSnackbar({
        open: true,
        message: 'No access token available. Please reconnect.',
        severity: 'error',
      });
      return;
    }

    try {
      setSnackbar({
        open: true,
        message: 'Syncing all events to Google Calendar...',
        severity: 'info',
      });

      const response = await fetch(`${env.API_URL}/google-calendar/sync-all-to-google`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          accessToken: googleAuth.accessToken,
          userId: 'default-user', // Using the same default userId as backend
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      setSnackbar({
        open: true,
        message: `Sync completed! ${data.summary.created} created, ${data.summary.updated} updated${data.summary.errors > 0 ? `, ${data.summary.errors} errors` : ''}`,
        severity: data.summary.errors > 0 ? 'warning' : 'success',
      });
    } catch (error: any) {
      // Check if it's a 401 unauthorized error (token expired)
      if (error?.response?.status === 401 || error?.status === 401) {
        googleAuth.handleTokenExpired();
        setSnackbar({
          open: true,
          message: 'Google access token expired. Please reconnect to Google Calendar.',
          severity: 'error',
        });
      } else {
        setSnackbar({
          open: true,
          message: 'Failed to sync to Google Calendar',
          severity: 'error',
        });
      }
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent>
          <Typography color="text.secondary">
            Loading Google Calendar status...
          </Typography>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <GoogleIcon sx={{ mr: 1, color: '#4285f4' }} />
            <Typography variant="h6" component="h6">
              Calendar
            </Typography>
            {googleAuth.isAuthenticated && (
              <Chip
                icon={<CheckCircleIcon />}
                label="Connected"
                color="success"
                size="small"
                sx={{ ml: 1 }}
              />
            )}
          </Box>

          {googleAuth.isAuthenticated ? (
            <Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Your Google Calendar is connected. You can sync events between your local calendar and Google Calendar.
              </Typography>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Button
                  variant="outlined"
                  startIcon={<SyncIcon />}
                  onClick={handleSyncFromGoogle}
                  disabled={syncFromGoogle.isPending}
                  fullWidth
                  size="small"
                >
                  {syncFromGoogle.isPending ? 'Syncing...' : 'Sync from Google'}
                </Button>

                <Button
                  variant="outlined"
                  startIcon={<CloudSyncIcon />}
                  onClick={handleSyncToGoogle}
                  disabled={syncToGoogle.isPending}
                  fullWidth
                  size="small"
                >
                  {syncToGoogle.isPending ? 'Syncing...' : 'Sync to Google'}
                </Button>

                <Button
                  variant="text"
                  startIcon={<LogoutIcon />}
                  onClick={googleAuth.logout}
                  fullWidth
                  size="small"
                  color="error"
                >
                  Disconnect
                </Button>
              </Box>
            </Box>
          ) : (
            <Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Connect your Google Calendar to sync events and access your existing calendar data.
              </Typography>

              <Button
                variant="contained"
                startIcon={<GoogleIcon />}
                onClick={handleConnect}
                disabled={getOAuthUrl.isPending}
                fullWidth
                sx={{
                  backgroundColor: '#4285f4',
                  '&:hover': {
                    backgroundColor: '#3367d6',
                  },
                }}
              >
                {getOAuthUrl.isPending ? 'Connecting...' : 'Connect Google Calendar'}
              </Button>

              <Alert severity="info" sx={{ mt: 2 }}>
                This will open a new window to authenticate with Google.
              </Alert>
            </Box>
          )}
        </CardContent>
      </Card>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          variant="filled"
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
};

export default GoogleConnectCard;