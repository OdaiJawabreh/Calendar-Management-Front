import React from 'react';
import {
  Drawer,
  Box,
  Typography,
  Card,
  CardContent,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  SelectChangeEvent,
} from '@mui/material';
import { DateRange } from '@/types/event';
import GoogleConnectCard from './GoogleConnectCard';

const DRAWER_WIDTH = 300;

interface SidebarProps {
  currentDateRange: DateRange;
  sourceFilter: 'all' | 'local' | 'google';
  onSourceFilterChange: (filter: 'all' | 'local' | 'google') => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  currentDateRange,
  sourceFilter,
  onSourceFilterChange,
}) => {
  const handleSourceFilterChange = (event: SelectChangeEvent) => {
    onSourceFilterChange(event.target.value as 'all' | 'local' | 'google');
  };

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: DRAWER_WIDTH,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: DRAWER_WIDTH,
          boxSizing: 'border-box',
          position: 'relative',
          height: '100%',
        },
      }}
    >
      <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 2, height: '100%' }}>
        {/* Filters */}
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Filters
            </Typography>
            
            <FormControl fullWidth size="small">
              <InputLabel>Event Source</InputLabel>
              <Select
                value={sourceFilter}
                label="Event Source"
                onChange={handleSourceFilterChange}
              >
                <MenuItem value="all">All Events</MenuItem>
                <MenuItem value="local">Local Only</MenuItem>
                <MenuItem value="google">Google Only</MenuItem>
              </Select>
            </FormControl>
          </CardContent>
        </Card>

        {/* Google Integration */}
        <GoogleConnectCard currentDateRange={currentDateRange} />

        {/* Quick Stats */}
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Quick Stats
            </Typography>
            <Typography variant="body2" color="text.secondary">
              View detailed statistics about your events and calendar usage.
            </Typography>
          </CardContent>
        </Card>

        {/* Help */}
        <Card sx={{ mt: 'auto' }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Tips
            </Typography>
            <Typography variant="body2" color="text.secondary">
              • Click on any date to create a new event
              • Drag events to reschedule them
              • Connect Google Calendar for two-way sync
              • Use filters to focus on specific event sources
            </Typography>
          </CardContent>
        </Card>
      </Box>
    </Drawer>
  );
};

export default Sidebar;