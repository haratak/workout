# Workout App - React Native + Supabase

A comprehensive workout tracking application built with React Native (Expo), TypeScript, and Supabase. Track your workout plans, schedule training sessions, and monitor your progress with automatic interval timers and local notifications.

## Features

- **User Authentication**: Secure email-based authentication powered by Supabase Auth
- **Workout Plans**: Create and manage custom workout plans with multiple exercises
- **Exercise Management**: Add exercises with rep-based or time-based sets
- **Schedule Management**: Schedule workouts to specific dates with calendar view
- **Real-time Workout Sessions**: Execute workouts with automatic interval timers
- **Local Notifications**: Get notified when rest periods are complete
- **Workout History**: Track all completed workouts and view statistics
- **Offline Support**: Ready for offline-first architecture with WatermelonDB (optional)

## Tech Stack

- **Frontend**: React Native (Expo), TypeScript
- **Backend**: Supabase (PostgreSQL + Auth)
- **State Management**: Zustand
- **Navigation**: Expo Router
- **Styling**: NativeWind (Tailwind CSS for React Native)
- **Notifications**: Expo Notifications

## Prerequisites

- Node.js 18+ and npm
- Expo CLI (`npm install -g expo-cli`)
- A Supabase account ([sign up here](https://supabase.com))
- iOS Simulator (Mac) or Android Emulator, or Expo Go app on your phone

## Setup Instructions

### 1. Clone and Install Dependencies

```bash
git clone <your-repo-url>
cd workout
npm install
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. In your Supabase project dashboard, go to **SQL Editor**
3. Copy and paste the contents of `supabase-schema.sql` and run it
4. Go to **Settings > API** to find your project URL and anon key

### 3. Configure Environment Variables

```bash
cp .env.example .env
```

Edit `.env` and add your Supabase credentials:

```
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url_here
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

### 4. Run the App

```bash
# Start the development server
npm start

# Run on iOS (Mac only)
npm run ios

# Run on Android
npm run android

# Run on web
npm run web
```

## Project Structure

```
workout/
├── app/                      # Expo Router screens
│   ├── (auth)/              # Authentication screens
│   │   ├── signin.tsx
│   │   └── signup.tsx
│   ├── (tabs)/              # Main tab navigation
│   │   ├── index.tsx        # Plans list
│   │   ├── schedule.tsx     # Schedule view
│   │   ├── history.tsx      # Workout history
│   │   └── profile.tsx      # User profile
│   ├── plan/                # Plan management
│   │   ├── create.tsx       # Create new plan
│   │   └── [id].tsx         # Plan details & exercises
│   └── workout/             # Workout execution
│       └── [id].tsx         # Active workout session
├── components/              # Reusable UI components
├── lib/                     # Core libraries
│   ├── supabase/           # Supabase client configuration
│   ├── store/              # Zustand state management
│   │   ├── authStore.ts    # Authentication state
│   │   ├── planStore.ts    # Plans & exercises state
│   │   ├── workoutStore.ts # Workout sessions state
│   │   └── historyStore.ts # Workout history state
│   └── notifications.ts    # Notification utilities
├── types/                   # TypeScript type definitions
│   └── database.ts         # Supabase database types
├── supabase-schema.sql     # Database schema (run in Supabase)
└── README.md
```

## Database Schema

The app uses the following main tables:

- **plans**: Workout plans with default intervals
- **exercises**: Exercises within plans (rep or time-based)
- **sets**: Individual sets for each exercise
- **scheduled_workouts**: Workouts scheduled to specific dates
- **workout_sessions**: Active/completed workout sessions
- **performed_sets**: Actual performance data for each set

See `supabase-schema.sql` for complete schema with Row Level Security policies.

## Usage Guide

### Creating Your First Plan

1. Open the app and sign up/sign in
2. Tap the **+** button on the Plans screen
3. Enter plan details (name, description, intervals)
4. Tap "Create Plan"
5. In the plan detail screen, tap **+** to add exercises
6. For each exercise, specify:
   - Exercise name
   - Type (reps or time)
   - Number of sets
   - Target value

### Scheduling Workouts

1. Go to the **Schedule** tab
2. Tap the **+** button
3. Select a plan to schedule
4. The workout will appear in your schedule

### Executing a Workout

1. In the Schedule tab, tap "Start" on a scheduled workout
2. Follow the on-screen instructions
3. Enter actual reps/time after completing each set
4. Rest timers will run automatically between sets
5. Complete all exercises to finish the workout

## Future Enhancements

- **Offline Support**: Full offline functionality with WatermelonDB and sync
- **Weight Tracking**: Track weights used for each exercise
- **1RM Calculator**: Automatic one-rep max calculations
- **Weekly Templates**: Auto-generate workout schedules
- **Social Features**: Share workouts on social media
- **Advanced Statistics**: Detailed progress charts and analytics
- **Exercise Library**: Pre-built exercise database with instructions

## Troubleshooting

### Supabase Connection Issues

- Verify your `.env` file has the correct credentials
- Check that your Supabase project is running
- Ensure Row Level Security policies are enabled

### Notifications Not Working

- Make sure you've granted notification permissions
- Notifications require a physical device (may not work in simulators)
- Check that `expo-notifications` is properly configured in `app.json`

### Build Errors

```bash
# Clear cache and reinstall
rm -rf node_modules
npm install
npx expo start --clear
```

## License

MIT

## Contributing

Pull requests are welcome! For major changes, please open an issue first to discuss what you would like to change.
