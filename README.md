# RaktaMitra - Blood Donation App

A production-ready React Native Expo app for connecting blood donors with patients in need. Built with Supabase for real-time data management and secure authentication.

## Features

### For Donors
- **Dashboard with Motivational Quotes** - Inspiring quotes to encourage blood donation
- **Donation Statistics** - Track total donations and lives saved (3 lives per donation)
- **Eligibility Status** - Real-time eligibility tracking with cooldown periods (90 days)
- **Nearby Blood Requests** - View pending requests from patients with urgency levels
- **Request Acceptance** - Accept donation requests and track commitments
- **Eligibility Quiz** - Comprehensive health screening questionnaire
- **Donation History** - Track all verified donations

### For Patients
- **Create Blood Requests** - Request specific blood types with urgency levels
- **Location-Based Matching** - Automatic donor notification within 20km radius
- **Request Tracking** - Monitor request status in real-time
- **Hospital Information** - Specify hospital details and location
- **Request Management** - View and manage all active requests

### Core Features
- **Secure Authentication** - Email/password authentication with Supabase
- **Role-Based Access** - Separate experiences for donors, patients, and admins
- **Real-Time Notifications** - In-app notifications with unread badges
- **Geolocation Services** - Location-based donor-patient matching
- **Profile Management** - Complete user profiles with verification
- **Image Uploads** - Aadhaar verification and profile photos
- **Responsive Design** - Optimized for all screen sizes
- **Pull-to-Refresh** - Update data with simple gestures
- **Loading States** - Smooth user experience with proper feedback

## Tech Stack

- **Frontend**: React Native with Expo SDK 54
- **Backend**: Supabase (PostgreSQL + PostGIS)
- **Authentication**: Supabase Auth
- **Storage**: Supabase Storage for images
- **Navigation**: Expo Router with typed routes
- **State Management**: React Context API
- **TypeScript**: Full type safety
- **Icons**: Lucide React Native

## Database Schema

### Tables
1. **profiles** - User information for donors, patients, and admins
2. **donor_eligibility** - Donor eligibility status and quiz results
3. **blood_requests** - Patient blood donation requests
4. **transactions** - Donation transaction tracking
5. **notifications** - In-app notification system

### Security
- Row Level Security (RLS) enabled on all tables
- Users can only access their own data
- Donors can view all pending requests
- Secure Aadhaar document storage
- JWT-based authentication

## Setup Instructions

### Prerequisites
- Node.js 18+ installed
- Supabase account created
- Expo CLI installed globally

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup Database
Run the database setup script to see migration instructions:
```bash
npm run db:setup
```

Then apply migrations in your Supabase dashboard SQL Editor:
1. Copy content from `supabase/migrations/20251004145358_create_raktamitra_complete_schema.sql`
2. Run in Supabase SQL Editor
3. Copy content from `supabase/migrations/20251004150452_fix_rls_policies_infinite_recursion.sql`
4. Run in Supabase SQL Editor

### 3. Configure Environment Variables
The `.env` file should already be configured with your Supabase credentials:
```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

### 4. Start Development Server
```bash
npm run dev
```

### 5. Build for Web
```bash
npm run build:web
```

## Project Structure

```
├── app/                        # Expo Router screens
│   ├── (tabs)/                # Tab navigation screens
│   │   ├── index.tsx         # Home/Dashboard
│   │   ├── notifications.tsx # Notifications screen
│   │   └── profile.tsx       # Profile screen
│   ├── auth/                 # Authentication screens
│   │   ├── login.tsx
│   │   └── signup.tsx
│   ├── onboarding/           # Onboarding flow
│   │   ├── role-select.tsx
│   │   ├── donor-profile.tsx
│   │   ├── patient-profile.tsx
│   │   └── donor-quiz.tsx
│   ├── request/              # Request details
│   │   └── [id].tsx
│   ├── create-request.tsx    # Create blood request
│   └── _layout.tsx           # Root layout
├── components/               # Reusable components
│   ├── Button.tsx
│   ├── Input.tsx
│   ├── Picker.tsx
│   ├── ImagePicker.tsx
│   └── DonorDashboard.tsx
├── contexts/                 # React contexts
│   └── AuthContext.tsx
├── lib/                      # Utilities and services
│   ├── supabase.ts          # Supabase client
│   ├── types.ts             # TypeScript types
│   ├── constants.ts         # App constants
│   ├── utils.ts             # Utility functions
│   └── notification-service.ts # Notification polling
├── supabase/migrations/      # Database migrations
└── scripts/                  # Utility scripts
    └── setup-database.js
```

## Key Features Implementation

### Real-Time Notifications
- Automatic polling every 30 seconds
- Unread count badge on notifications tab
- Mark as read functionality
- Mark all as read option

### Donor Dashboard
- Random motivational quote on each visit
- Total donations counter
- Lives saved calculation (3 per donation)
- Eligibility status with countdown
- Color-coded status indicators

### Geolocation Matching
- PostGIS extension for distance calculations
- 20km default radius for donor matching
- Sort by distance functionality
- Location permission handling

### Security Features
- Row Level Security on all tables
- Encrypted Aadhaar storage
- JWT authentication
- Secure API endpoints
- Permission-based access control

## Blood Group Compatibility

Supported blood groups:
- A+, A-
- B+, B-
- O+, O-
- AB+, AB-

## Urgency Levels

1. **Low** - Green indicator
2. **Medium** - Orange indicator
3. **High** - Red indicator
4. **Emergency** - Dark red indicator

## Eligibility Quiz

8 comprehensive questions covering:
- Age (18-65 years)
- Weight (minimum 50kg)
- Recent illness history
- Surgery history (6 months)
- Tattoo/piercing history (6 months)
- Current medications
- Chronic conditions
- Pregnancy status

## Donation Cooldown

- **Period**: 90 days between donations
- **Tracking**: Automatic calculation
- **Status**: Real-time eligibility updates
- **Notifications**: When eligible to donate again

## Scripts

- `npm run dev` - Start development server
- `npm run build:web` - Build for web platform
- `npm run typecheck` - Run TypeScript type checking
- `npm run db:setup` - Show database setup instructions

## Environment

The app runs on:
- **Web**: Primary platform for development
- **iOS**: Via Expo Go or development build
- **Android**: Via Expo Go or development build

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run typecheck: `npm run typecheck`
5. Test thoroughly
6. Submit a pull request

## License

MIT License - Feel free to use for any purpose

## Support

For issues or questions:
1. Check existing issues on GitHub
2. Review the setup instructions
3. Verify database migrations are applied
4. Check Supabase connection

## Production Deployment

### Prerequisites
- Supabase project in production mode
- Environment variables configured
- Database migrations applied
- Storage buckets configured

### Deployment Steps
1. Build the web version: `npm run build:web`
2. Deploy to your hosting provider
3. Configure environment variables
4. Test authentication flow
5. Verify database connectivity

## Future Enhancements

- Push notifications via Expo
- Admin dashboard for verification
- SMS notifications
- Blood inventory tracking
- Donation certificates
- Social sharing features
- Gamification with badges
- Multi-language support
- Dark mode support

---

Built with ❤️ for saving lives through blood donation
