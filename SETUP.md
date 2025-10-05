# RaktaMitra - Quick Setup Guide

This guide will help you set up the RaktaMitra blood donation app in minutes.

## Step 1: Database Setup

### Option A: Using Supabase Dashboard (Recommended)

1. Open your Supabase project dashboard
2. Navigate to the SQL Editor
3. Run the migrations in order:

**First Migration:**
```bash
# Copy the content from:
supabase/migrations/20251004145358_create_raktamitra_complete_schema.sql

# Paste and run in Supabase SQL Editor
```

**Second Migration:**
```bash
# Copy the content from:
supabase/migrations/20251004150452_fix_rls_policies_infinite_recursion.sql

# Paste and run in Supabase SQL Editor
```

### Option B: Using Setup Script

```bash
npm run db:setup
```

This will show you instructions and file locations for the migrations.

## Step 2: Verify Database Setup

After running migrations, verify in Supabase dashboard:

✅ **Tables Created:**
- profiles
- donor_eligibility
- blood_requests
- transactions
- notifications

✅ **Extensions Enabled:**
- uuid-ossp
- postgis

✅ **RLS Policies:**
- All tables should show "RLS enabled"
- Multiple policies per table

## Step 3: Configure Storage (Optional)

For Aadhaar and profile photo uploads:

1. Go to Supabase Dashboard → Storage
2. Create two buckets:
   - `profile-photos` (public)
   - `aadhaar-documents` (private)
3. Set up appropriate policies

## Step 4: Test the App

```bash
# Start development server
npm run dev

# Access the app in browser
# Default: http://localhost:8081
```

### Test User Flow

1. **Sign Up**
   - Create an account with email/password
   - Choose role (Donor or Patient)

2. **Complete Profile**
   - Fill in required information
   - Upload photos (optional for testing)
   - Allow location permissions

3. **For Donors**
   - Complete eligibility quiz
   - View dashboard with stats
   - Browse nearby blood requests

4. **For Patients**
   - Create a blood request
   - Specify urgency and location
   - Track request status

## Troubleshooting

### Database Connection Issues

**Problem:** "Failed to fetch" or connection errors

**Solution:**
1. Check `.env` file has correct Supabase URL and anon key
2. Verify Supabase project is active
3. Check browser console for specific errors

### Infinite Recursion Error

**Problem:** "infinite recursion detected in policy"

**Solution:**
1. Ensure second migration was applied
2. Check RLS policies in Supabase dashboard
3. Policies should NOT query the profiles table recursively

### Location Permissions

**Problem:** Location not working

**Solution:**
1. Allow location permissions in browser
2. Check device location services are enabled
3. For web, use HTTPS (location API requirement)

### Type Errors

**Problem:** TypeScript compilation errors

**Solution:**
```bash
# Run typecheck to see errors
npm run typecheck

# Usually fixed by:
npm install
```

## Common Issues

### 1. No notifications appearing

- Check notification polling is working (every 30 seconds)
- Verify notifications table exists
- Check user permissions in RLS policies

### 2. Can't accept blood requests

- Verify donor is eligible (completed quiz)
- Check blood_requests RLS policies
- Ensure status is 'pending'

### 3. Images not uploading

- Storage buckets must be created
- Check storage policies
- Verify image picker permissions

## Development Tips

### Quick Commands

```bash
# Type checking
npm run typecheck

# Build for web
npm run build:web

# Database setup help
npm run db:setup
```

### Useful Supabase Queries

**Check if tables exist:**
```sql
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public';
```

**Check RLS policies:**
```sql
SELECT tablename, policyname, permissive, cmd
FROM pg_policies
WHERE schemaname = 'public';
```

**View all users:**
```sql
SELECT * FROM auth.users;
```

**View all profiles:**
```sql
SELECT id, role, name, email, onboarding_completed
FROM profiles;
```

## Production Checklist

Before going to production:

- [ ] All migrations applied successfully
- [ ] Storage buckets configured with proper policies
- [ ] Environment variables set correctly
- [ ] RLS policies tested and working
- [ ] Authentication flow tested
- [ ] Location permissions working
- [ ] Notifications working
- [ ] Test on multiple devices
- [ ] Performance optimized
- [ ] Error handling tested

## Getting Help

If you encounter issues:

1. Check this setup guide
2. Review README.md for detailed information
3. Check Supabase dashboard for errors
4. Review browser console logs
5. Verify all migrations were applied

## Next Steps

Once setup is complete:

1. Create test donor and patient accounts
2. Test the complete donation flow
3. Verify notifications work
4. Test on different devices
5. Configure production deployment

---

Need more help? Check the main README.md for detailed documentation.
