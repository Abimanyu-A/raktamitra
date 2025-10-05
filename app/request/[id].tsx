import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { MapPin, Clock, Droplet, CircleAlert as AlertCircle } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { BloodRequest } from '@/lib/types';
import { Button } from '@/components/Button';
import { getUrgencyColor, formatDateTime } from '@/lib/utils';

export default function RequestDetail() {
  const { id } = useLocalSearchParams();
  const { profile } = useAuth();
  const router = useRouter();
  const [request, setRequest] = useState<BloodRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState(false);
  const [slots, setSlots] = useState<{ id: string; slot_time: string }[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);

  const fetchSlots = async () => {
    if (!id) return;
    const {data, error} = await supabase
      .from('donation_slots')
      .select('*')
      .eq('request_id', id)
      .order('slot_time', { ascending: true });

    if (error) console.error('Error fetching slots:', error);
    else setSlots(data);
  };

  useEffect(() => {
    fetchRequest();
    fetchSlots();
  }, [id]);

  const fetchRequest = async () => {
    try {
      const { data, error } = await supabase
        .from('blood_requests')
        .select('*')
        .eq('id', id)
        .maybeSingle();

      if (error) throw error;
      setRequest(data);
    } catch (error) {
      console.error('Error fetching request:', error);
      Alert.alert('Error', 'Failed to load request details');
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async () => {
    if (!request || !profile) return;

    Alert.alert(
      'Accept Request',
      'Are you sure you want to accept this blood donation request?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Accept',
          onPress: async () => {
            setAccepting(true);
            try {
              const { error: requestError } = await supabase
                .from('blood_requests')
                .update({
                  status: 'accepted',
                  accepted_by: profile.id,
                })
                .eq('id', request.id);

              if (requestError) throw requestError;

              const { error: transactionError } = await supabase
                .from('transactions')
                .insert({
                  donor_id: profile.id,
                  patient_id: request.patient_id,
                  request_id: request.id,
                  donor_confirmed: false,
                  patient_confirmed: false,
                  admin_verified: false,
                  scheduled_slot_id: selectedSlot,
                });

              const { error } = await supabase
                .from('donation_slots')
                .update({ confirmed: true })
                .match({ id: selectedSlot });  

              if (transactionError) throw transactionError;

              const { error: notificationError } = await supabase
                .from('notifications')
                .insert({
                  user_id: request.patient_id,
                  title: 'Donor Found!',
                  message: `A donor has accepted your blood request for ${request.blood_group} at ${request.hospital_name}`,
                  type: 'request_accepted',
                  data: { request_id: request.id, donor_id: profile.id },
                });

              if (notificationError) console.error('Notification error:', notificationError);

              Alert.alert(
                'Success',
                'You have accepted this request. Please proceed to the hospital at the scheduled time.',
                [
                  {
                    text: 'OK',
                    onPress: () => router.back(),
                  },
                ]
              );
            } catch (error: any) {
              Alert.alert('Error', error.message || 'Failed to accept request');
            } finally {
              setAccepting(false);
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#dc2626" />
      </View>
    );
  }

  if (!request) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Request not found</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={[styles.urgencyBar, { backgroundColor: getUrgencyColor(request.urgency) }]} />
        <View style={styles.headerContent}>
          <View style={styles.bloodBadge}>
            <Droplet size={32} color="#fff" />
            <Text style={styles.bloodBadgeText}>{request.blood_group}</Text>
          </View>
          <View style={styles.headerInfo}>
            <Text style={styles.hospitalName}>{request.hospital_name}</Text>
            <View style={[styles.urgencyBadge, { backgroundColor: `${getUrgencyColor(request.urgency)}20` }]}>
              <AlertCircle size={16} color={getUrgencyColor(request.urgency)} />
              <Text style={[styles.urgencyText, { color: getUrgencyColor(request.urgency) }]}>
                {request.urgency.toUpperCase()} PRIORITY
              </Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Location</Text>
          <View style={styles.infoRow}>
            <MapPin size={20} color="#dc2626" />
            <Text style={styles.infoText}>{request.hospital_address}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Request Details</Text>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Units Needed</Text>
            <Text style={styles.detailValue}>{request.units_needed} unit(s)</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Requested On</Text>
            <Text style={styles.detailValue}>{formatDateTime(request.created_at)}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Status</Text>
            <Text style={[styles.detailValue, { color: request.status === 'pending' ? '#f59e0b' : '#10b981' }]}>
              {request.status.toUpperCase()}
            </Text>
          </View>
        </View>
        {slots.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Proposed Donation Slots</Text>
            {slots.map(slot => (
              <View key={slot.id} style={{ marginBottom: 10 }}>
                <Button
                  title={new Date(slot.slot_time).toLocaleString('en-US', {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                  variant={selectedSlot === slot.id ? 'primary' : 'outline'}
                  onPress={() => setSelectedSlot(slot.id)}
                />
              </View>
            ))}
          </View>
        )}

        {request.notes && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Additional Notes</Text>
            <Text style={styles.notesText}>{request.notes}</Text>
          </View>
        )}

        {request.status === 'pending' && profile?.role === 'donor' && (
          <View style={styles.actions}>
            <Button title="Accept Request" onPress={handleAccept} loading={accepting} />
            <Button title="Go Back" onPress={() => router.back()} variant="outline" />
          </View>
        )}

        {request.status === 'accepted' && (
          <View style={styles.acceptedMessage}>
            <Text style={styles.acceptedMessageText}>
              This request has already been accepted by a donor
            </Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#6b7280',
  },
  header: {
    backgroundColor: '#fff',
    paddingTop: 60,
    overflow: 'hidden',
  },
  urgencyBar: {
    height: 4,
  },
  headerContent: {
    flexDirection: 'row',
    padding: 24,
    alignItems: 'center',
    gap: 16,
  },
  bloodBadge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#dc2626',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bloodBadgeText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
    marginTop: 4,
  },
  headerInfo: {
    flex: 1,
  },
  hospitalName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  urgencyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    gap: 6,
  },
  urgencyText: {
    fontSize: 12,
    fontWeight: '600',
  },
  content: {
    padding: 16,
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
    textTransform: 'uppercase',
    marginBottom: 12,
    letterSpacing: 0.5,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  infoText: {
    flex: 1,
    fontSize: 16,
    color: '#111827',
    lineHeight: 22,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  detailLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  notesText: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
  },
  actions: {
    gap: 12,
  },
  acceptedMessage: {
    backgroundColor: '#fef3c7',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#fcd34d',
  },
  acceptedMessageText: {
    fontSize: 14,
    color: '#92400e',
    textAlign: 'center',
  },
});
