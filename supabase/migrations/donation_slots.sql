-- ============================================
-- 1. Create donation_slots table
-- ============================================

CREATE TABLE donation_slots (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  request_id uuid NOT NULL REFERENCES blood_requests(id) ON DELETE CASCADE,
  proposed_by text NOT NULL CHECK (proposed_by IN ('patient', 'donor')),
  slot_time timestamptz NOT NULL,
  confirmed boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Indexes for performance
CREATE INDEX idx_donation_slots_request_id ON donation_slots(request_id);
CREATE INDEX idx_donation_slots_confirmed ON donation_slots(confirmed);

-- Trigger to auto-update updated_at
CREATE TRIGGER update_donation_slots_updated_at
  BEFORE UPDATE ON donation_slots
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- 2. Create donation_messages table
-- ============================================

CREATE TABLE donation_messages (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  request_id uuid NOT NULL REFERENCES blood_requests(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  message text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Index
CREATE INDEX idx_donation_messages_request_id ON donation_messages(request_id);

-- ============================================
-- 3. Row Level Security Policies
-- ============================================

-- Enable RLS
ALTER TABLE donation_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE donation_messages ENABLE ROW LEVEL SECURITY;

-- donation_slots: Only donor or patient of request can view
CREATE POLICY "Users can view their own donation slots"
  ON donation_slots FOR SELECT
  TO authenticated
  USING (request_id IN (SELECT id FROM blood_requests WHERE patient_id = auth.uid() OR accepted_by = auth.uid()));

-- donation_slots: Users can insert slots
CREATE POLICY "Users can insert donation slots"
  ON donation_slots FOR INSERT
  TO authenticated
  WITH CHECK (TRUE);

-- donation_slots: Users can update slots they proposed
CREATE POLICY "Users can update own donation slots"
  ON donation_slots FOR UPDATE
  TO authenticated
  USING (
    (proposed_by = 'patient' AND request_id IN (SELECT id FROM blood_requests WHERE patient_id = auth.uid()))
    OR
    (proposed_by = 'donor' AND request_id IN (SELECT id FROM blood_requests WHERE accepted_by = auth.uid()))
  )
  WITH CHECK (TRUE);

-- donation_messages: Only donor/patient can access messages
CREATE POLICY "Users can access donation messages"
  ON donation_messages FOR SELECT, INSERT
  TO authenticated
  USING (request_id IN (SELECT id FROM blood_requests WHERE patient_id = auth.uid() OR accepted_by = auth.uid()))
  WITH CHECK (request_id IN (SELECT id FROM blood_requests WHERE patient_id = auth.uid() OR accepted_by = auth.uid()));

-- ============================================
-- 4. Optional: Function to notify users
-- ============================================

-- Example: Insert notification when a slot is confirmed
CREATE OR REPLACE FUNCTION notify_slot_confirmation()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.confirmed = true AND OLD.confirmed = false THEN
    INSERT INTO notifications (user_id, title, message, type, data)
    SELECT patient_id, 
           'Donation Slot Confirmed', 
           'Your donation slot has been confirmed by the donor.', 
           'slot_confirmed',
           jsonb_build_object('slot_id', NEW.id, 'request_id', NEW.request_id)
    FROM blood_requests
    WHERE id = NEW.request_id;

    INSERT INTO notifications (user_id, title, message, type, data)
    SELECT accepted_by, 
           'Donation Slot Confirmed', 
           'You have confirmed a donation slot.', 
           'slot_confirmed',
           jsonb_build_object('slot_id', NEW.id, 'request_id', NEW.request_id)
    FROM blood_requests
    WHERE id = NEW.request_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to call function on update
CREATE TRIGGER trg_notify_slot_confirmation
  AFTER UPDATE ON donation_slots
  FOR EACH ROW
  EXECUTE FUNCTION notify_slot_confirmation();

-- ============================================
-- 5. Done
-- ============================================

-- Now the app can:
-- 1. Let patients propose multiple donation slots.
-- 2. Let donors confirm a slot.
-- 3. Automatically notify both parties.
-- 4. Store chat messages linked to the request.
