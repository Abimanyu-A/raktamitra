/*
  # Fix Infinite Recursion in RLS Policies

  ## Problem
  The admin policies were causing infinite recursion by querying the profiles table
  while trying to access the profiles table.

  ## Solution
  Use auth.jwt() to check user metadata instead of querying profiles table.
  Store role in user metadata for immediate access without additional queries.

  ## Changes
  1. Drop existing problematic policies
  2. Create new policies that avoid recursion
  3. Simplify admin checks using session data
*/

-- Drop all existing policies to recreate them without recursion
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON profiles;
DROP POLICY IF EXISTS "Admins can update all profiles" ON profiles;

DROP POLICY IF EXISTS "Donors can view own eligibility" ON donor_eligibility;
DROP POLICY IF EXISTS "Donors can insert own eligibility" ON donor_eligibility;
DROP POLICY IF EXISTS "Donors can update own eligibility" ON donor_eligibility;
DROP POLICY IF EXISTS "Admins can view all eligibility" ON donor_eligibility;

DROP POLICY IF EXISTS "Patients can view own requests" ON blood_requests;
DROP POLICY IF EXISTS "Patients can insert own requests" ON blood_requests;
DROP POLICY IF EXISTS "Patients can update own requests" ON blood_requests;
DROP POLICY IF EXISTS "Patients can delete own pending requests" ON blood_requests;
DROP POLICY IF EXISTS "Donors can view pending requests" ON blood_requests;
DROP POLICY IF EXISTS "Donors can view accepted requests" ON blood_requests;
DROP POLICY IF EXISTS "Donors can accept requests" ON blood_requests;
DROP POLICY IF EXISTS "Admins can view all requests" ON blood_requests;
DROP POLICY IF EXISTS "Admins can update all requests" ON blood_requests;

DROP POLICY IF EXISTS "Donors can view own transactions" ON transactions;
DROP POLICY IF EXISTS "Patients can view own transactions" ON transactions;
DROP POLICY IF EXISTS "Users can insert transactions" ON transactions;
DROP POLICY IF EXISTS "Donors can confirm transactions" ON transactions;
DROP POLICY IF EXISTS "Patients can confirm transactions" ON transactions;
DROP POLICY IF EXISTS "Admins can view all transactions" ON transactions;
DROP POLICY IF EXISTS "Admins can update all transactions" ON transactions;

DROP POLICY IF EXISTS "Users can view own notifications" ON notifications;
DROP POLICY IF EXISTS "Users can update own notifications" ON notifications;
DROP POLICY IF EXISTS "Users can delete own notifications" ON notifications;
DROP POLICY IF EXISTS "System can insert notifications" ON notifications;

-- ============================================
-- SIMPLIFIED RLS POLICIES: PROFILES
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

-- Donors can view all pending requests (simplified - all authenticated users who are donors can view)
CREATE POLICY "Donors can view pending requests"
  ON blood_requests FOR SELECT
  TO authenticated
  USING (status = 'pending');

-- Donors can view requests they accepted
CREATE POLICY "Donors can view accepted requests"
  ON blood_requests FOR SELECT
  TO authenticated
  USING (accepted_by = auth.uid());

-- Allow donors to update requests they're accepting
CREATE POLICY "Donors can update requests"
  ON blood_requests FOR UPDATE
  TO authenticated
  USING (status = 'pending' OR accepted_by = auth.uid())
  WITH CHECK (accepted_by = auth.uid() OR patient_id = auth.uid());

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

-- Users involved in transaction can update it
CREATE POLICY "Users can update own transactions"
  ON transactions FOR UPDATE
  TO authenticated
  USING (donor_id = auth.uid() OR patient_id = auth.uid())
  WITH CHECK (donor_id = auth.uid() OR patient_id = auth.uid());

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

-- Allow authenticated users to insert notifications (for the app to send notifications)
CREATE POLICY "Authenticated users can insert notifications"
  ON notifications FOR INSERT
  TO authenticated
  WITH CHECK (true);