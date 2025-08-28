import React, { useMemo, useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { Box, ToggleButton, ToggleButtonGroup, Paper, Chip, Typography } from '@mui/material';
import { DateSelectArg, EventClickArg, EventDropArg, EventApi } from '@fullcalendar/core';
import { useEvents, useUpdateEvent } from '@/features/events/useEvents';
import { CalendarEvent, DateRange } from '@/types/event';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays } from 'date-fns';

interface CalendarViewProps {
  onDateSelect: (start: Date, end: Date) => void;
  onEventClick: (event: CalendarEvent) => void;
  onDateRangeChange: (range: DateRange) => void;
  sourceFilter: 'all' | 'local' | 'google';
}

const CalendarView: React.FC<CalendarViewProps> = ({
  onDateSelect,
  onEventClick,
  onDateRangeChange,
  sourceFilter,
}) => {
  const [view, setView] = useState<'dayGridMonth' | 'timeGridWeek' | 'timeGridDay'>('dayGridMonth');
  const [currentRange, setCurrentRange] = useState<DateRange>(() => {
    const now = new Date();
    const start = startOfMonth(now);
    const end = endOfMonth(now);
    return {
      from: start.toISOString(),
      to: end.toISOString(),
    };
  });

  const { data: eventsData, isLoading } = useEvents(currentRange);
  const updateEvent = useUpdateEvent();

  const events = useMemo(() => {
    if (!eventsData?.items) return [];
    
    // Filter events based on sourceFilter
    const filteredEvents = eventsData.items.filter((event) => {
      if (sourceFilter === 'all') return true;
      return event.source === sourceFilter;
    });
    
    return filteredEvents.map((event) => ({
      id: event.id,
      title: event.title,
      start: event.start,
      end: event.end,
      allDay: event.allDay,
      backgroundColor: event.source === 'google' ? '#34a853' : '#6366f1',
      borderColor: event.source === 'google' ? '#137333' : '#4f46e5',
      textColor: '#ffffff',
      extendedProps: {
        ...event,
      },
    }));
  }, [eventsData, sourceFilter]);

  const handleViewChange = (
    _event: React.MouseEvent<HTMLElement>,
    newView: 'dayGridMonth' | 'timeGridWeek' | 'timeGridDay' | null,
  ) => {
    if (newView !== null) {
      setView(newView);
    }
  };

  const handleDateSelect = (selectInfo: DateSelectArg) => {
    onDateSelect(selectInfo.start, selectInfo.end);
  };

  const handleEventClick = (clickInfo: EventClickArg) => {
    const event = clickInfo.event.extendedProps as CalendarEvent;
    onEventClick(event);
  };

  const handleEventDrop = async (dropInfo: EventDropArg) => {
    const event = dropInfo.event;
    const eventData = event.extendedProps as CalendarEvent;

    try {
      await updateEvent.mutateAsync({
        id: eventData.id,
        start: event.start?.toISOString() || eventData.start,
        end: event.end?.toISOString() || eventData.end,
      });
    } catch (error) {
      console.error('Failed to update event:', error);
      dropInfo.revert();
    }
  };

  const handleEventResize = async (resizeInfo: any) => {
    const event = resizeInfo.event;
    const eventData = event.extendedProps as CalendarEvent;

    try {
      await updateEvent.mutateAsync({
        id: eventData.id,
        start: event.start?.toISOString() || eventData.start,
        end: event.end?.toISOString() || eventData.end,
      });
    } catch (error) {
      console.error('Failed to update event:', error);
      resizeInfo.revert();
    }
  };

  const handleDatesSet = (dateInfo: any) => {
    const range: DateRange = {
      from: dateInfo.start.toISOString(),
      to: dateInfo.end.toISOString(),
    };
    setCurrentRange(range);
    onDateRangeChange(range);
  };

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* View Controls */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <ToggleButtonGroup
          value={view}
          exclusive
          onChange={handleViewChange}
          aria-label="calendar view"
          size="small"
        >
          <ToggleButton value="dayGridMonth" aria-label="month view">
            Month
          </ToggleButton>
          <ToggleButton value="timeGridWeek" aria-label="week view">
            Week
          </ToggleButton>
          <ToggleButton value="timeGridDay" aria-label="day view">
            Day
          </ToggleButton>
        </ToggleButtonGroup>

        {/* Legend */}
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
          <Typography variant="caption" color="text.secondary">
            Legend:
          </Typography>
          <Chip
            label="Local"
            size="small"
            sx={{ 
              backgroundColor: '#6366f1',
              color: 'white',
              fontSize: '0.7rem',
              height: 20,
              border: '1px solid #4f46e5',
            }}
          />
          <Chip
            label="Google"
            size="small"
            sx={{ 
              backgroundColor: '#34a853',
              color: 'white',
              fontSize: '0.7rem',
              height: 20,
              border: '1px solid #137333',
            }}
          />
        </Box>
      </Box>

      {/* Calendar */}
      <Paper sx={{ flexGrow: 1, p: 2 }}>
        <FullCalendar
          key={view}
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          headerToolbar={{
            left: 'prev,next today',
            center: 'title',
            right: '',
          }}
          initialView={view}
          editable={true}
          selectable={true}
          selectMirror={true}
          dayMaxEvents={true}
          weekends={true}
          events={events}
          select={handleDateSelect}
          eventClick={handleEventClick}
          eventDrop={handleEventDrop}
          eventResize={handleEventResize}
          datesSet={handleDatesSet}
          height="100%"
          eventDisplay="block"
          dayHeaderFormat={{ weekday: 'short' }}
          slotLabelFormat={{
            hour: 'numeric',
            minute: '2-digit',
            omitZeroMinute: false,
            meridiem: 'short',
          }}
        />
      </Paper>
    </Box>
  );
};

export default CalendarView;