import { z } from 'zod';

const attendeeSchema = z.object({
  email: z.string().email(),
  name: z.string().optional(),
});

const reminderSchema = z.object({
  minutes: z.number().min(0),
  method: z.enum(['popup', 'email']).optional(),
});

export const eventSchema = z.object({
  id: z.string(),
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  start: z.string(),
  end: z.string(),
  allDay: z.boolean().optional(),
  location: z.string().optional(),
  attendees: z.array(attendeeSchema).optional(),
  reminders: z.array(reminderSchema).optional(),
  source: z.enum(['local', 'google']),
  calendarId: z.string().optional(),
  googleEventId: z.string().optional(),
  status: z.enum(['confirmed', 'tentative', 'cancelled']).optional(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});

export const eventFormSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  start: z.date(),
  end: z.date(),
  allDay: z.boolean().optional(),
  location: z.string().optional(),
  attendees: z.array(attendeeSchema).optional(),
  reminders: z.array(reminderSchema).optional(),
  source: z.enum(['local', 'google']),
}).refine((data) => data.end > data.start, {
  message: 'End time must be after start time',
  path: ['end'],
});

export type EventFormValues = z.infer<typeof eventFormSchema>;