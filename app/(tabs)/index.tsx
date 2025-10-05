import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { useState, useEffect, useCallback } from 'react';
import { useRouter, useFocusEffect } from 'expo-router';
import { Droplet, MapPin, Clock, Plus } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { BloodRequest } from '@/lib/types';
import { getUrgencyColor, formatDateTime, calculateDistance } from '@/lib/utils';
import { Button } from '@/components/Button';
import { DonorDashboard } from '@/components/DonorDashboard';

export default function HomeScreen() {
  const { profile } = useAuth();
  const router = useRouter();
  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      fetchRequests();
    }, [profile])
  );

  const fetchRequests = async () => {
    if (!profile) return;

    try {
      if (profile.role === 'donor') {
        const { data, error } = await supabase
          .from('blood_requests')
          .select('*')
          .eq('status', 'pending')
          .order('created_at', { ascending: false });

        if (error) throw error;
        setRequests(data || []);
      } else if (profile.role === 'patient') {
        const { data, error } = await supabase
          .from('blood_requests')
          .select('*')
          .eq('patient_id', profile.id)
          .order('created_at', { ascending: false });

        if (error) throw error;
        setRequests(data || []);
      }
    } catch (error) {
      console.error('Error fetching requests:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchRequests();
  };

  if (profile?.role === 'donor') {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Dashboard</Text>
          <Text style={styles.headerSubtitle}>Your impact on saving lives</Text>
        </View>

        <ScrollView
          style={styles.scrollView}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
          <DonorDashboard donorId={profile.id} />

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Nearby Blood Requests</Text>
            <Text style={styles.sectionSubtitle}>People who need your help</Text>
          </View>

          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#dc2626" />
            </View>
          ) : requests.length === 0 ? (
            <View style={styles.emptySection}>
              <Droplet size={48} color="#d1d5db" />
              <Text style={styles.emptyText}>No blood requests nearby</Text>
              <Text style={styles.emptySubtext}>Check back later for donation opportunities</Text>
            </View>
          ) : (
            requests.map((request) => (
              <TouchableOpacity
                key={request.id}
                style={styles.requestCard}
                onPress={() => router.push(`/request/${request.id}`)}
              >
                <View style={styles.requestHeader}>
                  <View style={[styles.bloodBadge, { backgroundColor: getUrgencyColor(request.urgency) }]}>
                    <Text style={styles.bloodBadgeText}>{request.blood_group}</Text>
                  </View>
                  <View style={[styles.urgencyBadge, { backgroundColor: `${getUrgencyColor(request.urgency)}20` }]}>
                    <Text style={[styles.urgencyText, { color: getUrgencyColor(request.urgency) }]}>
                      {request.urgency.toUpperCase()}
                    </Text>
                  </View>
                </View>

                <Text style={styles.hospitalName}>{request.hospital_name}</Text>

                <View style={styles.infoRow}>
                  <MapPin size={16} color="#6b7280" />
                  <Text style={styles.infoText} numberOfLines={1}>
                    {request.hospital_address}
                  </Text>
                </View>

                <View style={styles.infoRow}>
                  <Clock size={16} color="#6b7280" />
                  <Text style={styles.infoText}>{formatDateTime(request.created_at)}</Text>
                </View>

                {request.notes && (
                  <Text style={styles.notes} numberOfLines={2}>
                    {request.notes}
                  </Text>
                )}

                <View style={styles.unitsContainer}>
                  <Text style={styles.unitsText}>{request.units_needed} unit(s) needed</Text>
                </View>
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      </View>
    );
  }

  if (profile?.role === 'patient') {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>My Requests</Text>
          <Text style={styles.headerSubtitle}>Manage your blood donation requests</Text>
        </View>

        <View style={styles.createButtonContainer}>
          <Button
            title="Create New Request"
            onPress={() => router.push('/create-request')}
          />
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#dc2626" />
          </View>
        ) : requests.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Droplet size={64} color="#d1d5db" />
            <Text style={styles.emptyText}>No requests yet</Text>
            <Text style={styles.emptySubtext}>Create a request when you need blood</Text>
          </View>
        ) : (
          <ScrollView
            style={styles.scrollView}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          >
            {requests.map((request) => (
              <View key={request.id} style={styles.requestCard}>
                <View style={styles.requestHeader}>
                  <View style={[styles.bloodBadge, { backgroundColor: getUrgencyColor(request.urgency) }]}>
                    <Text style={styles.bloodBadgeText}>{request.blood_group}</Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: request.status === 'pending' ? '#f59e0b20' : '#10b98120' }]}>
                    <Text style={[styles.statusText, { color: request.status === 'pending' ? '#f59e0b' : '#10b981' }]}>
                      {request.status.toUpperCase()}
                    </Text>
                  </View>
                </View>

                <Text style={styles.hospitalName}>{request.hospital_name}</Text>

                <View style={styles.infoRow}>
                  <MapPin size={16} color="#6b7280" />
                  <Text style={styles.infoText} numberOfLines={1}>
                    {request.hospital_address}
                  </Text>
                </View>

                <View style={styles.infoRow}>
                  <Clock size={16} color="#6b7280" />
                  <Text style={styles.infoText}>{formatDateTime(request.created_at)}</Text>
                </View>

                <View style={styles.unitsContainer}>
                  <Text style={styles.unitsText}>{request.units_needed} unit(s) needed</Text>
                </View>
              </View>
            ))}
          </ScrollView>
        )}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text>Loading...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6b7280',
  },
  createButtonContainer: {
    padding: 16,
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 48,
  },
  sectionHeader: {
    padding: 16,
    paddingBottom: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#6b7280',
  },
  emptySection: {
    padding: 48,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 8,
    textAlign: 'center',
  },
  requestCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  requestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  bloodBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  bloodBadgeText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
  urgencyBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  urgencyText: {
    fontSize: 12,
    fontWeight: '600',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  hospitalName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#6b7280',
  },
  notes: {
    fontSize: 14,
    color: '#374151',
    marginTop: 8,
    fontStyle: 'italic',
  },
  unitsContainer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  unitsText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#dc2626',
  },
});
