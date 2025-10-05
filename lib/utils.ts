import { DONATION_COOLDOWN_DAYS } from './constants';

export function calculateNextEligibleDate(lastDonationDate: Date): Date {
  const nextDate = new Date(lastDonationDate);
  nextDate.setDate(nextDate.getDate() + DONATION_COOLDOWN_DAYS);
  return nextDate;
}

export function isEligibleToDonate(nextEligibleDate: Date | null): boolean {
  if (!nextEligibleDate) return true;
  return new Date() >= new Date(nextEligibleDate);
}

export function evaluateQuizEligibility(answers: Record<string, boolean>): boolean {
  const requiredTrue = ['age', 'weight', 'recent_illness'];
  const requiredFalse = ['recent_surgery', 'recent_tattoo', 'medications', 'chronic_conditions'];

  for (const key of requiredTrue) {
    if (!answers[key]) return false;
  }

  for (const key of requiredFalse) {
    if (answers[key]) return false;
  }

  return true;
}

export function formatBloodGroup(bloodGroup: string): string {
  return bloodGroup;
}

export function getUrgencyColor(urgency: string): string {
  switch (urgency) {
    case 'low':
      return '#10b981';
    case 'medium':
      return '#f59e0b';
    case 'high':
      return '#ef4444';
    case 'emergency':
      return '#dc2626';
    default:
      return '#6b7280';
  }
}

export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  return distance;
}

function toRad(degrees: number): number {
  return degrees * (Math.PI / 180);
}

export function formatDate(date: string | Date): string {
  const d = new Date(date);
  return d.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function formatDateTime(date: string | Date): string {
  const d = new Date(date);
  return d.toLocaleString('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
