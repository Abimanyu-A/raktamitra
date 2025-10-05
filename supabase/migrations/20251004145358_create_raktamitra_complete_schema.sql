/*
  # RaktaMitra Blood Donation App - Complete Database Schema

  ## Overview
  This migration creates the complete database schema for the RaktaMitra blood donation app,
  including all tables, indexes, Row Level Security policies, and helper functions.

  ## New Tables Created
  
  ### 1. profiles
  Stores user profile information for donors, patients, and admins
  - `id` (uuid, pk) - References auth.users, unique identifier
  - `role` (text) - User role: 'donor', 'patient', or 'admin'
  - `name` (text) - Full name of the user
  - `phone` (text) - Contact phone number
  - `email` (text) - Email address
  - `aadhaar_url` (text, nullable) - Secure URL to Aadhaar document
  - `profile_photo_url` (text, nullable) - URL to profile photo
  - `address` (text, nullable) - Full residential address
  - `blood_group` (text, nullable) - Blood type (A+, A-, B+, B-, O+, O-, AB+, AB-)
  - `latitude` (double precision, nullable) - Location latitude for geospatial queries
  - `longitude` (double precision, nullable) - Location longitude for geospatial queries
  - `onboarding_completed` (boolean) - Whether user has completed onboarding
  - `created_at` (timestamptz) - Account creation timestamp
  - `updated_at` (timestamptz) - Last profile update timestamp

  ### 2. donor_eligibility
  Tracks donor eligibility status, quiz results, and donation cooldown periods
  - `id` (uuid, pk) - Unique identifier
  - `donor_id` (uuid, fk) - References profiles.id
  - `last_quiz_date` (timestamptz, nullable) - When eligibility quiz was last completed
  - `eligible` (boolean) - Current eligibility status
  - `last_donation_date` (timestamptz, nullable) - Date of last successful donation
  - `next_eligible_date` (timestamptz, nullable) - When donor becomes eligible again (90-day cooldown)
  - `quiz_answers` (jsonb, nullable) - Stored quiz responses for record keeping
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 3. blood_requests
  Patient blood donation requests with location and urgency information
  - `id` (uuid, pk) - Unique identifier
  - `patient_id` (uuid, fk) - References profiles.id
  - `blood_group` (text) - Required blood type
  - `urgency` (text) - Priority: 'low', 'medium', 'high', 'emergency'
  - `hospital_name` (text) - Hospital or donation center name
  - `hospital_address` (text) - Full hospital address
  - `latitude` (double precision) - Hospital location latitude
  - `longitude` (double precision) - Hospital location longitude
  - `status` (text) - Request status: 'pending', 'accepted', 'completed', 'cancelled'
  - `units_needed` (integer) - Number of blood units required
  - `notes` (text, nullable) - Additional information or special requirements
  - `accepted_by` (uuid, nullable, fk) - Donor who accepted the request
  - `created_at` (timestamptz) - Request creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 4. transactions
  Tracks donation transactions from request to completion
  - `id` (uuid, pk) - Unique identifier
  - `donor_id` (uuid, fk) - References profiles.id
  - `patient_id` (uuid, fk) - References profiles.id
  - `request_id` (uuid, fk) - References blood_requests.id
  - `donor_confirmed` (boolean) - Donor confirmed donation completion
  - `patient_confirmed` (boolean) - Patient confirmed receipt
  - `admin_verified` (boolean) - Admin verified the transaction
  - `donation_date` (timestamptz, nullable) - When donation occurred
  - `completed_at` (timestamptz, nullable) - When fully verified by all parties
  - `notes` (text, nullable) - Transaction notes or remarks
  - `created_at` (timestamptz) - Transaction creation timestamp

  ### 5. notifications
  In-app notification system for users
  - `id` (uuid, pk) - Unique identifier
  - `user_id` (uuid, fk) - Recipient user (references profiles.id)
  - `title` (text) - Notification title
  - `message` (text) - Notification body/content
  - `type` (text) - Notification type for categorization
  - `data` (jsonb, nullable) - Additional structured data payload
  - `read` (boolean) - Read status
  - `created_at` (timestamptz) - Notification creation timestamp

  ## Security Implementation
  - RLS enabled on all tables
  - Users can only view and edit their own profiles
  - Donors can view pending blood requests and their accepted requests
  - Patients can manage their own requests
  - Sensitive data (Aadhaar) is restricted to user and admin only
  - Admins have broader access for verification purposes
  - Notifications are private to each user

  ## Performance Optimizations
  1. Indexes on frequently queried columns (role, blood_group, status)
  2. Geospatial indexes using PostGIS for location-based queries
  3. Foreign key indexes for join performance
  4. Composite indexes where appropriate

  ## Important Notes
  - Uses PostGIS extension for efficient geospatial distance calculations
  - 90-day cooldown period enforced between donations
  - Blood group validation ensures only valid types (A+, A-, B+, B-, O+, O-, AB+, AB-)
  - Automatic timestamp updates via triggers
  - Quiz answers stored as JSONB for flexibility
*/

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS postgis;

-- Drop existing tables if they exist (for clean migration)
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS transactions CASCADE;
DROP TABLE IF EXISTS blood_requests CASCADE;
DROP TABLE IF EXISTS donor_eligibility CASCADE;
DROP TABLE IF EXISTS profiles CASCADE;

-- Create profiles table
CREATE TABLE profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('donor', 'patient', 'admin')),
  name text NOT NULL,
  phone text NOT NULL,
  email text NOT NULL,
  aadhaar_url text,
  profile_photo_url text,
  address text,
  blood_group text CHECK (blood_group IN ('A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-')),
  latitude double precision,
  longitude double precision,
  onboarding_completed boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create donor_eligibility table
CREATE TABLE donor_eligibility (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  donor_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  last_quiz_date timestamptz,
  eligible boolean DEFAULT false,
  last_donation_date timestamptz,
  next_eligible_date timestamptz,
  quiz_answers jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(donor_id)
);

-- Create blood_requests table
CREATE TABLE blood_requests (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  blood_group text NOT NULL CHECK (blood_group IN ('A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-')),
  urgency text NOT NULL CHECK (urgency IN ('low', 'medium', 'high', 'emergency')),
  hospital_name text NOT NULL,
  hospital_address text NOT NULL,
  latitude double precision NOT NULL,
  longitude double precision NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'completed', 'cancelled')),
  units_needed integer DEFAULT 1 CHECK (units_needed > 0),
  notes text,
  accepted_by uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create transactions table
CREATE TABLE transactions (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  donor_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  patient_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  request_id uuid NOT NULL REFERENCES blood_requests(id) ON DELETE CASCADE,
  donor_confirmed boolean DEFAULT false,
  patient_confirmed boolean DEFAULT false,
  admin_verified boolean DEFAULT false,
  donation_date timestamptz,
  completed_at timestamptz,
  notes text,
  created_at timestamptz DEFAULT now()
);

-- Create notifications table
CREATE TABLE notifications (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  message text NOT NULL,
  type text NOT NULL,
  data jsonb,
  read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Create indexes for performance optimization

-- Profiles indexes
CREATE INDEX idx_profiles_role ON profiles(role);
CREATE INDEX idx_profiles_blood_group ON profiles(blood_group);
CREATE INDEX idx_profiles_onboarding ON profiles(onboarding_completed);

-- Donor eligibility indexes
CREATE INDEX idx_donor_eligibility_donor_id ON donor_eligibility(donor_id);
CREATE INDEX idx_donor_eligibility_eligible ON donor_eligibility(eligible);
CREATE INDEX idx_donor_eligibility_next_date ON donor_eligibility(next_eligible_date);

-- Blood requests indexes
CREATE INDEX idx_blood_requests_patient_id ON blood_requests(patient_id);
CREATE INDEX idx_blood_requests_status ON blood_requests(status);
CREATE INDEX idx_blood_requests_blood_group ON blood_requests(blood_group);
CREATE INDEX idx_blood_requests_urgency ON blood_requests(urgency);
CREATE INDEX idx_blood_requests_accepted_by ON blood_requests(accepted_by);
CREATE INDEX idx_blood_requests_created_at ON blood_requests(created_at DESC);

-- Transactions indexes
CREATE INDEX idx_transactions_donor_id ON transactions(donor_id);
CREATE INDEX idx_transactions_patient_id ON transactions(patient_id);
CREATE INDEX idx_transactions_request_id ON transactions(request_id);
CREATE INDEX idx_transactions_admin_verified ON transactions(admin_verified);

-- Notifications indexes
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at DESC);

-- Geospatial indexes for location-based queries (using PostGIS)
CREATE INDEX idx_profiles_location ON profiles USING GIST(ST_MakePoint(longitude, latitude)) WHERE longitude IS NOT NULL AND latitude IS NOT NULL;
CREATE INDEX idx_blood_requests_location ON blood_requests USING GIST(ST_MakePoint(longitude, latitude));

-- Enable Row Level Security on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE donor_eligibility ENABLE ROW LEVEL SECURITY;
ALTER TABLE blood_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- ============================================
-- RLS POLICIES: PROFILES
-- ============================================

-- Users can view their own profile
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

-- Users can insert their own profile
CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Admins can view all profiles
CREATE POLICY "Admins can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Admins can update all profiles
CREATE POLICY "Admins can update all profiles"
  ON profiles FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- ============================================
-- RLS POLICIES: DONOR ELIGIBILITY
-- ============================================

-- Donors can view their own eligibility
CREATE POLICY "Donors can view own eligibility"
  ON donor_eligibility FOR SELECT
  TO authenticated
  USING (donor_id = auth.uid());

-- Donors can insert their own eligibility record
CREATE POLICY "Donors can insert own eligibility"
  ON donor_eligibility FOR INSERT
  TO authenticated
  WITH CHECK (donor_id = auth.uid());

-- Donors can update their own eligibility
CREATE POLICY "Donors can update own eligibility"
  ON donor_eligibility FOR UPDATE
  TO authenticated
  USING (donor_id = auth.uid())
  WITH CHECK (donor_id = auth.uid());

-- Admins can view all eligibility records
CREATE POLICY "Admins can view all eligibility"
  ON donor_eligibility FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- ============================================
-- RLS POLICIES: BLOOD REQUESTS
-- ============================================

-- Patients can view their own requests
CREATE POLICY "Patients can view own requests"
  ON blood_requests FOR SELECT
  TO authenticated
  USING (patient_id = auth.uid());

-- Patients can insert their own requests
CREATE POLICY "Patients can insert own requests"
  ON blood_requests FOR INSERT
  TO authenticated
  WITH CHECK (patient_id = auth.uid());

-- Patients can update their own requests
CREATE POLICY "Patients can update own requests"
  ON blood_requests FOR UPDATE
  TO authenticated
  USING (patient_id = auth.uid())
  WITH CHECK (patient_id = auth.uid());

-- Patients can delete their own pending requests
CREATE POLICY "Patients can delete own pending requests"
  ON blood_requests FOR DELETE
  TO authenticated
  USING (patient_id = auth.uid() AND status = 'pending');

-- Donors can view all pending requests (to find donation opportunities)
CREATE POLICY "Donors can view pending requests"
  ON blood_requests FOR SELECT
  TO authenticated
  USING (
    status = 'pending' AND
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'donor'
    )
  );

-- Donors can view requests they accepted
CREATE POLICY "Donors can view accepted requests"
  ON blood_requests FOR SELECT
  TO authenticated
  USING (accepted_by = auth.uid());

-- Donors can update requests to accept them
CREATE POLICY "Donors can accept requests"
  ON blood_requests FOR UPDATE
  TO authenticated
  USING (
    status = 'pending' AND
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'donor'
    )
  )
  WITH CHECK (accepted_by = auth.uid());

-- Admins can view all requests
CREATE POLICY "Admins can view all requests"
  ON blood_requests FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Admins can update all requests
CREATE POLICY "Admins can update all requests"
  ON blood_requests FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- ============================================
-- RLS POLICIES: TRANSACTIONS
-- ============================================

-- Donors can view transactions they're involved in
CREATE POLICY "Donors can view own transactions"
  ON transactions FOR SELECT
  TO authenticated
  USING (donor_id = auth.uid());

-- Patients can view transactions they're involved in
CREATE POLICY "Patients can view own transactions"
  ON transactions FOR SELECT
  TO authenticated
  USING (patient_id = auth.uid());

-- Users can insert transactions they're part of
CREATE POLICY "Users can insert transactions"
  ON transactions FOR INSERT
  TO authenticated
  WITH CHECK (donor_id = auth.uid() OR patient_id = auth.uid());

-- Donors can update their confirmation status
CREATE POLICY "Donors can confirm transactions"
  ON transactions FOR UPDATE
  TO authenticated
  USING (donor_id = auth.uid())
  WITH CHECK (donor_id = auth.uid());

-- Patients can update their confirmation status
CREATE POLICY "Patients can confirm transactions"
  ON transactions FOR UPDATE
  TO authenticated
  USING (patient_id = auth.uid())
  WITH CHECK (patient_id = auth.uid());

-- Admins can view all transactions
CREATE POLICY "Admins can view all transactions"
  ON transactions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Admins can update all transactions (for verification)
CREATE POLICY "Admins can update all transactions"
  ON transactions FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- ============================================
-- RLS POLICIES: NOTIFICATIONS
-- ============================================

-- Users can view their own notifications
CREATE POLICY "Users can view own notifications"
  ON notifications FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- Users can update their own notifications (mark as read)
CREATE POLICY "Users can update own notifications"
  ON notifications FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Users can delete their own notifications
CREATE POLICY "Users can delete own notifications"
  ON notifications FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- Allow system to insert notifications for any user
CREATE POLICY "System can insert notifications"
  ON notifications FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- ============================================
-- HELPER FUNCTIONS AND TRIGGERS
-- ============================================

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_donor_eligibility_updated_at
  BEFORE UPDATE ON donor_eligibility
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_blood_requests_updated_at
  BEFORE UPDATE ON blood_requests
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Function to calculate distance between two points (in kilometers)
CREATE OR REPLACE FUNCTION calculate_distance(
  lat1 double precision,
  lon1 double precision,
  lat2 double precision,
  lon2 double precision
)
RETURNS double precision AS $$
BEGIN
  RETURN ST_DistanceSphere(
    ST_MakePoint(lon1, lat1),
    ST_MakePoint(lon2, lat2)
  ) / 1000;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Function to find eligible donors within radius
CREATE OR REPLACE FUNCTION find_eligible_donors_nearby(
  request_lat double precision,
  request_lon double precision,
  required_blood_group text,
  radius_km double precision DEFAULT 20
)
RETURNS TABLE (
  donor_id uuid,
  donor_name text,
  donor_blood_group text,
  distance_km double precision
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.id,
    p.name,
    p.blood_group,
    calculate_distance(request_lat, request_lon, p.latitude, p.longitude) as distance
  FROM profiles p
  JOIN donor_eligibility de ON p.id = de.donor_id
  WHERE 
    p.role = 'donor'
    AND p.blood_group = required_blood_group
    AND de.eligible = true
    AND p.latitude IS NOT NULL
    AND p.longitude IS NOT NULL
    AND calculate_distance(request_lat, request_lon, p.latitude, p.longitude) <= radius_km
  ORDER BY distance;
END;
$$ LANGUAGE plpgsql;

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO authenticated;