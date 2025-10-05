import { BloodGroup, QuizQuestion } from './types';

export const BLOOD_GROUPS: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

export const URGENCY_LEVELS = [
  { value: 'low', label: 'Low', color: '#10b981' },
  { value: 'medium', label: 'Medium', color: '#f59e0b' },
  { value: 'high', label: 'High', color: '#ef4444' },
  { value: 'emergency', label: 'Emergency', color: '#dc2626' },
];

export const DONOR_ELIGIBILITY_QUIZ: QuizQuestion[] = [
  {
    id: 'age',
    question: 'Are you between 18 and 65 years old?',
    type: 'boolean',
    required: true,
  },
  {
    id: 'weight',
    question: 'Do you weigh at least 50 kg (110 lbs)?',
    type: 'boolean',
    required: true,
  },
  {
    id: 'recent_illness',
    question: 'Have you been free from any illness or infection for the past 2 weeks?',
    type: 'boolean',
    required: true,
  },
  {
    id: 'recent_surgery',
    question: 'Have you had any surgery in the past 6 months?',
    type: 'boolean',
    required: true,
  },
  {
    id: 'recent_tattoo',
    question: 'Have you gotten a tattoo or piercing in the past 6 months?',
    type: 'boolean',
    required: true,
  },
  {
    id: 'medications',
    question: 'Are you currently taking any antibiotics or medications?',
    type: 'boolean',
    required: true,
  },
  {
    id: 'chronic_conditions',
    question: 'Do you have any chronic conditions (diabetes, heart disease, etc.)?',
    type: 'boolean',
    required: true,
  },
  {
    id: 'pregnancy',
    question: 'Are you currently pregnant or have you been pregnant in the last 6 months?',
    type: 'boolean',
    required: false,
  },
];

export const DONATION_COOLDOWN_DAYS = 90;

export const NOTIFICATION_RADIUS_KM = 20;

export const MOTIVATIONAL_QUOTES = [
  "Every blood donor is a life saver.",
  "Donate blood, save a life. Be a hero.",
  "The gift of blood is the gift of life.",
  "A single pint can save three lives.",
  "Be someone's hero. Donate blood today.",
  "Donate blood. All it costs is a little time. It could save a life.",
  "Your blood can bring a smile to someone's face.",
  "Give blood and keep the world beating.",
  "Safe blood saves lives.",
  "Blood donation is the best charity in the world.",
  "Real heroes donate blood.",
  "One blood donation can make a difference.",
  "Be a part of someone's survival story.",
  "Blood donors are the real superheroes.",
  "Share your blood, share your life.",
];
