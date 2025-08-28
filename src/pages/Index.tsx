import React, { useState } from 'react';
import { Box, Fab } from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import Header from '@/components/Header';
import CalendarView from '@/components/CalendarView';
import EventDialog from '@/components/EventDialog';
import Sidebar from '@/components/Sidebar';
import { CalendarEvent, DateRange } from '@/types/event';
import { startOfMonth, endOfMonth } from 'date-fns';

const Index = () => {
  const [eventDialogOpen, setEventDialogOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [selectedStart, setSelectedStart] = useState<Date | undefined>();
  const [selectedEnd, setSelectedEnd] = useState<Date | undefined>();
  const [sourceFilter, setSourceFilter] = useState<'all' | 'local' | 'google'>('all');
  const [currentDateRange, setCurrentDateRange] = useState<DateRange>(() => {
    const now = new Date();
    return {
      from: startOfMonth(now).toISOString(),
      to: endOfMonth(now).toISOString(),
    };
  });

  const handleDateSelect = (start: Date, end: Date) => {
    setSelectedStart(start);
    setSelectedEnd(end);
    setSelectedEvent(null);
    setEventDialogOpen(true);
  };

  const handleEventClick = (event: CalendarEvent) => {
    setSelectedEvent(event);
    setSelectedStart(undefined);
    setSelectedEnd(undefined);
    setEventDialogOpen(true);
  };

  const handleCreateEvent = () => {
    setSelectedEvent(null);
    setSelectedStart(new Date());
    setSelectedEnd(new Date(Date.now() + 60 * 60 * 1000)); // 1 hour later
    setEventDialogOpen(true);
  };

  const handleCloseEventDialog = () => {
    setEventDialogOpen(false);
    setSelectedEvent(null);
    setSelectedStart(undefined);
    setSelectedEnd(undefined);
  };

  const handleDateRangeChange = (range: DateRange) => {
    setCurrentDateRange(range);
  };

  const handleSourceFilterChange = (filter: 'all' | 'local' | 'google') => {
    setSourceFilter(filter);
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      <Header currentDateRange={currentDateRange} />
      
      <Box sx={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Sidebar
          currentDateRange={currentDateRange}
          sourceFilter={sourceFilter}
          onSourceFilterChange={handleSourceFilterChange}
        />
        
        <Box sx={{ flex: 1, p: 2, overflow: 'auto' }}>
          <CalendarView
            onDateSelect={handleDateSelect}
            onEventClick={handleEventClick}
            onDateRangeChange={handleDateRangeChange}
            sourceFilter={sourceFilter}
          />
        </Box>
      </Box>

      {/* Floating Action Button */}
      <Fab
        color="primary"
        aria-label="add event"
        onClick={handleCreateEvent}
        sx={{
          position: 'fixed',
          bottom: 24,
          right: 24,
        }}
      >
        <AddIcon />
      </Fab>

      {/* Event Dialog */}
      <EventDialog
        open={eventDialogOpen}
        onClose={handleCloseEventDialog}
        event={selectedEvent}
        initialStart={selectedStart}
        initialEnd={selectedEnd}
      />
    </Box>
  );
};

export default Index;
