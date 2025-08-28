import React from 'react';
import { Box, Card, CardContent, Typography, Button, CircularProgress, Alert, Divider } from '@mui/material';
import { Google as GoogleIcon, Person as PersonIcon } from '@mui/icons-material';
import { useAuth } from './useAuth';

interface RequireAuthProps {
  children: React.ReactNode;
}

const RequireAuth: React.FC<RequireAuthProps> = ({ children }) => {
  const { user, loading, signIn, demoSignIn } = useAuth();

  const handleDemoSignIn = () => {
    demoSignIn();
  };

  if (loading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="100vh"
      >
        <CircularProgress />
      </Box>
    );
  }

  if (!user) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="100vh"
        bgcolor="background.default"
      >
        <Card sx={{ maxWidth: 500, mx: 2 }}>
          <CardContent sx={{ textAlign: 'center', p: 4 }}>
            <Typography variant="h4" component="h1" gutterBottom>
              Calendar App
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
              Sign in with your Google account to access your calendar and sync with Google Calendar.
            </Typography>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Button
                variant="contained"
                size="large"
                startIcon={<GoogleIcon />}
                onClick={signIn}
                fullWidth
                sx={{
                  backgroundColor: '#4285f4',
                  '&:hover': {
                    backgroundColor: '#3367d6',
                  },
                }}
              >
                Sign in with Google
              </Button>

              <Divider sx={{ my: 1 }}>
                <Typography variant="body2" color="text.secondary">
                  OR
                </Typography>
              </Divider>

              <Button
                variant="outlined"
                size="large"
                startIcon={<PersonIcon />}
                onClick={handleDemoSignIn}
                fullWidth
                color="secondary"
              >
                Continue with Demo Mode
              </Button>
            </Box>

            <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: 'block' }}>
              Demo mode allows you to explore the calendar interface without Firebase setup
            </Typography>
          </CardContent>
        </Card>
      </Box>
    );
  }

  return <>{children}</>;
};

export default RequireAuth;