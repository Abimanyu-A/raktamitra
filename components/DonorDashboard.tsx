import { View, Text, StyleSheet } from 'react-native';
import { useEffect, useState } from 'react';
import { Droplet, Award, Heart, TrendingUp } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { MOTIVATIONAL_QUOTES } from '@/lib/constants';

interface DonorStats {
  totalDonations: number;
  livesSaved: number;
  eligibilityStatus: string;
  nextEligibleDate: string | null;
}

interface DonorDashboardProps {
  donorId: string;
}

export function DonorDashboard({ donorId }: DonorDashboardProps) {
  const [stats, setStats] = useState<DonorStats>({
    totalDonations: 0,
    livesSaved: 0,
    eligibilityStatus: 'Unknown',
    nextEligibleDate: null,
  });
  const [quote] = useState(() =>
    MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)]
  );

  useEffect(() => {
    fetchDonorStats();
  }, [donorId]);

  const fetchDonorStats = async () => {
    try {
      const [transactionsResult, eligibilityResult] = await Promise.all([
        supabase
          .from('transactions')
          .select('*', { count: 'exact' })
          .eq('donor_id', donorId)
          .eq('admin_verified', true),
        supabase
          .from('donor_eligibility')
          .select('*')
          .eq('donor_id', donorId)
          .maybeSingle(),
      ]);

      const totalDonations = transactionsResult.count || 0;
      const livesSaved = totalDonations * 3;

      let eligibilityStatus = 'Unknown';
      let nextEligibleDate = null;

      if (eligibilityResult.data) {
        if (eligibilityResult.data.eligible) {
          eligibilityStatus = 'Eligible';
        } else if (eligibilityResult.data.next_eligible_date) {
          eligibilityStatus = 'On Cooldown';
          nextEligibleDate = eligibilityResult.data.next_eligible_date;
        } else {
          eligibilityStatus = 'Not Eligible';
        }
      }

      setStats({
        totalDonations,
        livesSaved,
        eligibilityStatus,
        nextEligibleDate,
      });
    } catch (error) {
      console.error('Error fetching donor stats:', error);
    }
  };

  const getDaysUntilEligible = () => {
    if (!stats.nextEligibleDate) return null;
    const nextDate = new Date(stats.nextEligibleDate);
    const today = new Date();
    const diffTime = nextDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  const daysUntilEligible = getDaysUntilEligible();

  return (
    <View style={styles.container}>
      <View style={styles.quoteCard}>
        <Text style={styles.quoteText}>{quote}</Text>
      </View>

      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: '#fee2e2' }]}>
            <Droplet size={24} color="#dc2626" />
          </View>
          <Text style={styles.statValue}>{stats.totalDonations}</Text>
          <Text style={styles.statLabel}>Total Donations</Text>
        </View>

        <View style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: '#fef3c7' }]}>
            <Heart size={24} color="#f59e0b" />
          </View>
          <Text style={styles.statValue}>{stats.livesSaved}</Text>
          <Text style={styles.statLabel}>Lives Saved</Text>
        </View>
      </View>

      <View style={styles.eligibilityCard}>
        <View style={styles.eligibilityHeader}>
          <Award size={20} color="#dc2626" />
          <Text style={styles.eligibilityTitle}>Eligibility Status</Text>
        </View>
        <View style={styles.eligibilityContent}>
          <View style={[
            styles.statusBadge,
            stats.eligibilityStatus === 'Eligible' ? styles.statusBadgeEligible :
            stats.eligibilityStatus === 'On Cooldown' ? styles.statusBadgeCooldown :
            styles.statusBadgeNotEligible
          ]}>
            <Text style={[
              styles.statusText,
              stats.eligibilityStatus === 'Eligible' ? styles.statusTextEligible :
              stats.eligibilityStatus === 'On Cooldown' ? styles.statusTextCooldown :
              styles.statusTextNotEligible
            ]}>
              {stats.eligibilityStatus}
            </Text>
          </View>
          {daysUntilEligible !== null && daysUntilEligible > 0 && (
            <Text style={styles.cooldownText}>
              You can donate again in {daysUntilEligible} days
            </Text>
          )}
          {stats.eligibilityStatus === 'Eligible' && (
            <Text style={styles.eligibleText}>
              You're ready to save lives! Check for nearby requests.
            </Text>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 16,
  },
  quoteCard: {
    backgroundColor: '#fef2f2',
    borderLeftWidth: 4,
    borderLeftColor: '#dc2626',
    padding: 16,
    borderRadius: 12,
  },
  quoteText: {
    fontSize: 16,
    fontStyle: 'italic',
    color: '#991b1b',
    lineHeight: 24,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statValue: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'center',
  },
  eligibilityCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  eligibilityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  eligibilityTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  eligibilityContent: {
    gap: 8,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  statusBadgeEligible: {
    backgroundColor: '#d1fae5',
  },
  statusBadgeCooldown: {
    backgroundColor: '#fef3c7',
  },
  statusBadgeNotEligible: {
    backgroundColor: '#fee2e2',
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  statusTextEligible: {
    color: '#065f46',
  },
  statusTextCooldown: {
    color: '#92400e',
  },
  statusTextNotEligible: {
    color: '#991b1b',
  },
  cooldownText: {
    fontSize: 14,
    color: '#6b7280',
  },
  eligibleText: {
    fontSize: 14,
    color: '#059669',
  },
});
