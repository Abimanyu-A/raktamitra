export type UserRole = 'donor' | 'patient' | 'admin';

export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'O+' | 'O-' | 'AB+' | 'AB-';

export type RequestUrgency = 'low' | 'medium' | 'high' | 'emergency';

export type RequestStatus = 'pending' | 'accepted' | 'completed' | 'cancelled';

export interface Profile {
  id: string;
  role: UserRole;
  name: string;
  phone: string;
  email: string;
  aadhaar_url?: string;
  profile_photo_url?: string;
  address?: string;
  blood_group?: BloodGroup;
  latitude?: number;
  longitude?: number;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface DonorEligibility {
  id: string;
  donor_id: string;
  last_quiz_date?: string;
  eligible: boolean;
  last_donation_date?: string;
  next_eligible_date?: string;
  quiz_answers?: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface BloodRequest {
  id: string;
  patient_id: string;
  blood_group: BloodGroup;
  urgency: RequestUrgency;
  hospital_name: string;
  hospital_address: string;
  latitude: number;
  longitude: number;
  status: RequestStatus;
  units_needed: number;
  notes?: string;
  accepted_by?: string;
  created_at: string;
  updated_at: string;
}

export interface Transaction {
  id: string;
  donor_id: string;
  patient_id: string;
  request_id: string;
  donor_confirmed: boolean;
  patient_confirmed: boolean;
  admin_verified: boolean;
  donation_date?: string;
  completed_at?: string;
  notes?: string;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: string;
  data?: Record<string, any>;
  read: boolean;
  created_at: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  type: 'boolean' | 'select' | 'number';
  options?: string[];
  required: boolean;
}
