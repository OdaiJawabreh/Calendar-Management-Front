# Calendar Management Frontend

A modern, production-ready React + TypeScript calendar application with Material UI, Firebase authentication, and Google Calendar integration.

## Features

- **Modern Tech Stack**: React + TypeScript, Vite, Material UI, FullCalendar
- **Authentication**: Firebase Google Sign-In
- **Calendar Views**: Month, Week, and Day views
- **Event Management**: Create, edit, delete, and drag-and-drop events
- **Google Calendar Integration**: Two-way sync with Google Calendar
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Real-time Updates**: React Query for efficient data management
- **Docker Support**: Containerized deployment with Docker and Docker Compose

## Prerequisites

- Node.js (version 18 or higher)
- npm or yarn package manager
- Docker and Docker Compose (for containerized deployment)
- Firebase project with Google Authentication enabled
- NestJS backend API (see API requirements below)

## Quick Start with Docker

### 1. Setup Environment

```bash
# Copy the example environment file
cp .env.example .env

# Edit .env with your actual credentials
# Add your Firebase configuration and backend API URL
```

### 2. Run with Docker Compose

```bash
# Build and start the frontend service
docker-compose up --build

# Or run in detached mode
docker-compose up -d --build
```

The frontend will be available at:
- **Frontend**: http://localhost:3000

**Note**: Make sure your backend service is running on http://localhost:4000 or update `VITE_API_URL` in your `.env` file.

### 3. Stop the Application

```bash
docker-compose down
```

### 4. Alternative: Run with Docker only

```bash
# Build the image
docker build -t calendar-frontend .

# Run the container
docker run -p 3000:3000 --env-file .env calendar-frontend
```

## Local Development Setup

### 1. Environment Configuration

Create a `.env` file in the root directory with the following variables:

```env
VITE_API_URL=http://localhost:4000
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
```

**Note**: For demo purposes, you can use the **Demo Mode** without setting up Firebase.

### 2. Installation

```bash
# Install dependencies
npm install

# Start the development server
npm run dev
```

The application will be available at `http://localhost:5173` (Vite default port).

## Docker Deployment

### Using Docker Compose (Recommended)

```bash
# Build and run the frontend service
docker-compose up --build

# Run in detached mode
docker-compose up -d --build

# View logs
docker-compose logs -f

# Stop the service
docker-compose down
```

### Using Docker Directly

```bash
# Build the frontend image
docker build -t calendar-frontend .

# Run the container
docker run -p 3000:3000 --env-file .env calendar-frontend

# Run in detached mode
docker run -d -p 3000:3000 --env-file .env --name calendar-frontend calendar-frontend
```

### Running Both Frontend and Backend

Since this is a separate repository, you'll need to run both services:

1. **Start Backend** (in backend repository):
```bash
docker-compose up -d --build
```

2. **Start Frontend** (in frontend repository):
```bash
docker-compose up -d --build
```

The complete application will be available at:
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:4000

### 3. Authentication Options

#### Option A: Demo Mode
- Click "Continue with Demo Mode" on the login screen
- Provides full calendar functionality with mock data
- No Firebase setup required
- Perfect for exploring the application features

#### Option B: Firebase Setup (For Production)
1. Create a Firebase project at https://console.firebase.google.com
2. Enable Google Authentication in the Firebase console
3. Add your domain to the authorized domains list
4. Copy the configuration values to your `.env` file

## Project Structure

```
src/
├── api/              # HTTP client and API calls
├── auth/             # Firebase authentication
├── components/       # Reusable UI components
├── features/         # Feature-specific hooks and logic
├── types/            # TypeScript type definitions
├── schemas/          # Zod validation schemas
├── config/           # Configuration files
└── app/              # Main app configuration
```

## Key Components

### CalendarView
- FullCalendar integration with month/week/day views
- Drag-and-drop event management
- Event creation via date selection
- Color-coded events (local vs Google)

### EventDialog
- Create and edit events with full form validation
- Support for attendees, reminders, and all-day events
- Different behavior for local vs Google events

### Google Integration
- OAuth flow for Google Calendar access
- Two-way sync between local and Google Calendar
- Connection status monitoring

## API Requirements

The frontend expects a NestJS backend with the following endpoints:

### Authentication
All requests must include `Authorization: Bearer <firebaseIdToken>` header.

### Events API
- `GET /events?from=ISO&to=ISO` - List events in date range
- `POST /events` - Create new event
- `PATCH /events/:id` - Update event
- `DELETE /events/:id` - Delete event

### Google Integration API
- `GET /integrations/google/status` - Check connection status
- `GET /integrations/google/oauth-url` - Get OAuth URL
- `POST /sync/google-to-local` - Sync from Google Calendar
- `POST /sync/local-to-google` - Sync to Google Calendar

## Usage

### Creating Events
1. Click the floating "+" button or select a date/time slot on the calendar
2. Fill in the event details in the dialog
3. Choose between local or Google Calendar storage
4. Save the event

### Managing Events
- **Edit**: Click on any event to open the edit dialog
- **Move**: Drag events to reschedule them
- **Resize**: Drag event borders to change duration
- **Delete**: Use the delete button in the event dialog

### Google Calendar Sync
1. Click "Connect Google Calendar" in the sidebar
2. Complete the OAuth flow in the popup window
3. Use "Sync from Google" to import events
4. Use "Sync to Google" to export local events

## Development

### Available Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Code Standards
- TypeScript for type safety
- ESLint + Prettier for code formatting
- React Hook Form + Zod for form validation
- Material UI for consistent design
- React Query for server state management

## Troubleshooting

### Common Issues

1. **Authentication errors**: Check Firebase configuration in `.env`
2. **API connection issues**: Verify backend URL and CORS settings
3. **Google Calendar sync**: Ensure proper OAuth scopes are configured
4. **Build errors**: Check TypeScript types and imports

### Debug Mode
The application includes detailed console logging for development. Check browser developer tools for error messages and network requests.

## Contributing

1. Follow the existing code structure and naming conventions
2. Add type definitions for new features
3. Include proper error handling
4. Test on both desktop and mobile devices
5. Update documentation for new features

## License

This project is licensed under the MIT License.