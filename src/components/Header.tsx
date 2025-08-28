import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Avatar,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Button,
  Box,
  Snackbar,
  Alert,
} from '@mui/material';
import {
  Person as PersonIcon,
  Logout as LogoutIcon,
  Sync as SyncIcon,
  CloudSync as CloudSyncIcon,
  Link as LinkIcon,
} from '@mui/icons-material';
import { useAuth } from '@/auth/useAuth';
import { useGoogleAuth } from '@/hooks/useGoogleAuth';
import { useGoogleStatus, useSyncFromGoogle, useSyncToGoogle } from '@/features/events/useSync';
import { DateRange } from '@/types/event';

interface HeaderProps {
  currentDateRange: DateRange;
}

const Header: React.FC<HeaderProps> = ({ currentDateRange }) => {
  const { user, signOut } = useAuth();
  const googleAuth = useGoogleAuth();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' | 'info' }>({
    open: false,
    message: '',
    severity: 'success',
  });

  const { data: googleStatus } = useGoogleStatus();
  const syncFromGoogle = useSyncFromGoogle();
  const syncToGoogle = useSyncToGoogle();

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      handleMenuClose();
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  const handleSyncFromGoogle = async () => {
    if (!googleAuth.accessToken) {
      setSnackbar({
        open: true,
        message: 'No Google access token available. Please connect to Google Calendar first.',
        severity: 'error',
      });
      handleMenuClose();
      return;
    }

    if (!user?.uid) {
      setSnackbar({
        open: true,
        message: 'User not authenticated.',
        severity: 'error',
      });
      handleMenuClose();
      return;
    }

    try {
      const result = await syncFromGoogle.mutateAsync({
        userId: user.uid,
        accessToken: googleAuth.accessToken,
        from: currentDateRange.from,
        to: currentDateRange.to,
      });
      setSnackbar({
        open: true,
        message: `Pulled ${result.pulled || 0} events from Google Calendar`,
        severity: 'success',
      });
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Failed to sync from Google Calendar',
        severity: 'error',
      });
    }
    handleMenuClose();
  };

  const handleSyncToGoogle = async () => {
    if (!googleAuth.accessToken) {
      setSnackbar({
        open: true,
        message: 'No Google access token available. Please connect to Google Calendar first.',
        severity: 'error',
      });
      handleMenuClose();
      return;
    }

    // For bulk sync to Google, we need to implement a different approach
    // For now, show an informational message
    setSnackbar({
      open: true,
      message: 'Use the sync button on individual events to push them to Google Calendar',
      severity: 'info',
    });
    handleMenuClose();
  };



  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  return (
    <>
      <AppBar position="sticky" elevation={1}>
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Calendar
          </Typography>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {googleStatus?.connected && (
              <>
                <Button
                  color="inherit"
                  startIcon={<SyncIcon />}
                  onClick={handleSyncFromGoogle}
                  disabled={syncFromGoogle.isPending}
                  size="small"
                >
                  Sync from Google
                </Button>
                <Button
                  color="inherit"
                  startIcon={<CloudSyncIcon />}
                  onClick={handleSyncToGoogle}
                  disabled={syncToGoogle.isPending}
                  size="small"
                >
                  Sync to Google
                </Button>
              </>
            )}

            <IconButton
              size="large"
              edge="end"
              aria-label="account menu"
              aria-controls="account-menu"
              aria-haspopup="true"
              onClick={handleMenuOpen}
              color="inherit"
            >
              <Avatar
                src={user?.photoURL || undefined}
                alt={user?.displayName || 'User'}
                sx={{ width: 32, height: 32 }}
              >
                {user?.displayName?.[0] || 'U'}
              </Avatar>
            </IconButton>

            <Menu
              id="account-menu"
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleMenuClose}
              anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'right',
              }}
              transformOrigin={{
                vertical: 'top',
                horizontal: 'right',
              }}
            >
              <MenuItem onClick={handleMenuClose}>
                <ListItemIcon>
                  <PersonIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText>
                  {user?.displayName || user?.email}
                </ListItemText>
              </MenuItem>

              <MenuItem onClick={handleSignOut}>
                <ListItemIcon>
                  <LogoutIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText>Sign out</ListItemText>
              </MenuItem>
            </Menu>
          </Box>
        </Toolbar>
      </AppBar>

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

export default Header;