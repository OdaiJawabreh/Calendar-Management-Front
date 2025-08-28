import React, { useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControlLabel,
  Switch,
  Box,
  Chip,
  IconButton,
  Typography,
  Alert,
  Autocomplete,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
} from '@mui/material';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { Delete as DeleteIcon, Add as AddIcon } from '@mui/icons-material';
import { useForm, Controller, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CalendarEvent, EventFormData } from '@/types/event';
import { eventFormSchema, EventFormValues } from '@/schemas/event';
import { useCreateEvent, useUpdateEvent, useDeleteEvent } from '@/features/events/useEvents';

interface EventDialogProps {
  open: boolean;
  onClose: () => void;
  event?: CalendarEvent | null;
  initialStart?: Date;
  initialEnd?: Date;
}

const EventDialog: React.FC<EventDialogProps> = ({
  open,
  onClose,
  event,
  initialStart,
  initialEnd,
}) => {
  const isEditing = !!event;
  const createEvent = useCreateEvent();
  const updateEvent = useUpdateEvent();
  const deleteEvent = useDeleteEvent();

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<EventFormValues>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: {
      title: '',
      description: '',
      start: initialStart || new Date(),
      end: initialEnd || new Date(Date.now() + 60 * 60 * 1000), // 1 hour later
      allDay: false,
      location: '',
      attendees: [],
      reminders: [{ minutes: 10, method: 'popup' }],
      source: 'local',
    },
  });

  const {
    fields: attendeeFields,
    append: appendAttendee,
    remove: removeAttendee,
  } = useFieldArray({
    control,
    name: 'attendees',
  });

  const {
    fields: reminderFields,
    append: appendReminder,
    remove: removeReminder,
  } = useFieldArray({
    control,
    name: 'reminders',
  });

  const allDay = watch('allDay');

  useEffect(() => {
    if (open) {
      if (event) {
        reset({
          title: event.title,
          description: event.description || '',
          start: new Date(event.start),
          end: new Date(event.end),
          allDay: event.allDay || false,
          location: event.location || '',
          attendees: event.attendees || [],
          reminders: event.reminders || [{ minutes: 10, method: 'popup' }],
          source: event.source,
        });
      } else {
        reset({
          title: '',
          description: '',
          start: initialStart || new Date(),
          end: initialEnd || new Date(Date.now() + 60 * 60 * 1000),
          allDay: false,
          location: '',
          attendees: [],
          reminders: [{ minutes: 10, method: 'popup' }],
          source: 'local',
        });
      }
    }
  }, [open, event, initialStart, initialEnd, reset]);

  const onSubmit = async (data: EventFormValues) => {
    try {
      const eventData = {
        ...data,
        start: data.start.toISOString(),
        end: data.end.toISOString(),
      };

      if (isEditing && event) {
        await updateEvent.mutateAsync({
          id: event.id,
          ...eventData,
        });
      } else {
        await createEvent.mutateAsync(eventData);
      }

      onClose();
    } catch (error) {
      console.error('Failed to save event:', error);
    }
  };

  const handleDelete = async () => {
    if (event && window.confirm('Are you sure you want to delete this event?')) {
      try {
        await deleteEvent.mutateAsync(event.id);
        onClose();
      } catch (error) {
        console.error('Failed to delete event:', error);
      }
    }
  };

  const handleAddAttendee = () => {
    appendAttendee({ email: '', name: '' });
  };

  const handleAddReminder = () => {
    appendReminder({ minutes: 15, method: 'popup' });
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth="md"
        fullWidth
        PaperProps={{
          component: 'form',
          onSubmit: handleSubmit(onSubmit),
        }}
      >
        <DialogTitle>
          {isEditing ? 'Edit Event' : 'Create New Event'}
        </DialogTitle>

        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, pt: 1 }}>
            {/* Title */}
            <Controller
              name="title"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Title"
                  fullWidth
                  required
                  error={!!errors.title}
                  helperText={errors.title?.message}
                />
              )}
            />

            {/* Date and Time */}
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              <Controller
                name="start"
                control={control}
                render={({ field }) => (
                  <DateTimePicker
                    label="Start"
                    value={field.value}
                    onChange={field.onChange}
                    disabled={allDay}
                    slotProps={{
                      textField: {
                        error: !!errors.start,
                        helperText: errors.start?.message,
                        fullWidth: true,
                      },
                    }}
                  />
                )}
              />

              <Controller
                name="end"
                control={control}
                render={({ field }) => (
                  <DateTimePicker
                    label="End"
                    value={field.value}
                    onChange={field.onChange}
                    disabled={allDay}
                    slotProps={{
                      textField: {
                        error: !!errors.end,
                        helperText: errors.end?.message,
                        fullWidth: true,
                      },
                    }}
                  />
                )}
              />
            </Box>

            {/* All Day Toggle */}
            <Controller
              name="allDay"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={<Switch {...field} checked={field.value} />}
                  label="All day"
                />
              )}
            />

            {/* Description */}
            <Controller
              name="description"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Description"
                  multiline
                  rows={3}
                  fullWidth
                />
              )}
            />

            {/* Location */}
            <Controller
              name="location"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Location"
                  fullWidth
                />
              )}
            />

            {/* Source */}
            <Controller
              name="source"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth>
                  <InputLabel>Source</InputLabel>
                  <Select {...field} label="Source" disabled={isEditing}>
                    <MenuItem value="local">Local</MenuItem>
                    <MenuItem value="google">Google</MenuItem>
                  </Select>
                </FormControl>
              )}
            />

            {/* Attendees */}
            <Box>
              <Typography variant="subtitle2" gutterBottom>
                Attendees
                <IconButton size="small" onClick={handleAddAttendee} sx={{ ml: 1 }}>
                  <AddIcon />
                </IconButton>
              </Typography>
              {attendeeFields.map((field, index) => (
                <Box key={field.id} sx={{ display: 'flex', gap: 1, mb: 1 }}>
                  <Controller
                    name={`attendees.${index}.email`}
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        label="Email"
                        type="email"
                        size="small"
                        sx={{ flex: 1 }}
                      />
                    )}
                  />
                  <Controller
                    name={`attendees.${index}.name`}
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        label="Name"
                        size="small"
                        sx={{ flex: 1 }}
                      />
                    )}
                  />
                  <IconButton
                    size="small"
                    onClick={() => removeAttendee(index)}
                    color="error"
                  >
                    <DeleteIcon />
                  </IconButton>
                </Box>
              ))}
            </Box>

            {/* Reminders */}
            <Box>
              <Typography variant="subtitle2" gutterBottom>
                Reminders
                <IconButton size="small" onClick={handleAddReminder} sx={{ ml: 1 }}>
                  <AddIcon />
                </IconButton>
              </Typography>
              {reminderFields.map((field, index) => (
                <Box key={field.id} sx={{ display: 'flex', gap: 1, mb: 1, alignItems: 'center' }}>
                  <Controller
                    name={`reminders.${index}.minutes`}
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        label="Minutes before"
                        type="number"
                        size="small"
                        sx={{ width: 150 }}
                        onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                      />
                    )}
                  />
                  <Controller
                    name={`reminders.${index}.method`}
                    control={control}
                    render={({ field }) => (
                      <FormControl size="small" sx={{ width: 120 }}>
                        <InputLabel>Method</InputLabel>
                        <Select {...field} label="Method">
                          <MenuItem value="popup">Popup</MenuItem>
                          <MenuItem value="email">Email</MenuItem>
                        </Select>
                      </FormControl>
                    )}
                  />
                  <IconButton
                    size="small"
                    onClick={() => removeReminder(index)}
                    color="error"
                  >
                    <DeleteIcon />
                  </IconButton>
                </Box>
              ))}
            </Box>

            {event?.source === 'google' && (
              <Alert severity="info">
                This is a Google Calendar event. Some fields may be read-only.
              </Alert>
            )}
          </Box>
        </DialogContent>

        <DialogActions>
          {isEditing && (
            <Button
              onClick={handleDelete}
              color="error"
              startIcon={<DeleteIcon />}
              disabled={isSubmitting}
            >
              Delete
            </Button>
          )}
          <Box sx={{ flexGrow: 1 }} />
          <Button onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={isSubmitting}
          >
            {isEditing ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </LocalizationProvider>
  );
};

export default EventDialog;