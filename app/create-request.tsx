import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import * as Location from 'expo-location';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { Input } from '@/components/Input';
import { Button } from '@/components/Button';
import { Picker } from '@/components/Picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import { BLOOD_GROUPS, URGENCY_LEVELS } from '@/lib/constants';
import { BloodGroup, RequestUrgency } from '@/lib/types';

export default function CreateRequest() {
  const { profile } = useAuth();
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [bloodGroup, setBloodGroup] = useState<BloodGroup | ''>('');
  const [urgency, setUrgency] = useState<RequestUrgency | ''>('');
  const [hospitalName, setHospitalName] = useState('');
  const [hospitalAddress, setHospitalAddress] = useState('');
  const [unitsNeeded, setUnitsNeeded] = useState('1');
  const [notes, setNotes] = useState('');
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);

  const [slots, setSlots] = useState<Date[]>([]);
  const [showPicker, setShowPicker] = useState(false);
  const [pickerMode, setPickerMode] = useState<'date' | 'time'>('date');
  const [currentSlot, setCurrentSlot] = useState<Date>(new Date());

  useEffect(() => {
    getLocation();
  }, []);

  const getLocation = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Location access is needed for blood requests');
      return;
    }

    const loc = await Location.getCurrentPositionAsync({});
    setLocation({
      latitude: loc.coords.latitude,
      longitude: loc.coords.longitude,
    });
  };

  // Add slot from DateTimePicker
  const addSlot = () => {
    // Prevent duplicates
    if (!slots.find(s => s.getTime() === currentSlot.getTime())) {
      setSlots(prev => [...prev, currentSlot]);
    }
  };

  const handleSubmit = async () => {
    if (!bloodGroup || !urgency || !hospitalName || !hospitalAddress) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    if (!location) {
      Alert.alert('Error', 'Location is required. Please enable location access');
      return;
    }

    const units = parseInt(unitsNeeded);
    if (isNaN(units) || units < 1) {
      Alert.alert('Error', 'Please enter a valid number of units');
      return;
    }

    setLoading(true);
    try {
      // Create blood request
      const { data: requestData, error: requestError } = await supabase
        .from('blood_requests')
        .insert({
          patient_id: profile?.id,
          blood_group: bloodGroup,
          urgency,
          hospital_name: hospitalName,
          hospital_address: hospitalAddress,
          latitude: location.latitude,
          longitude: location.longitude,
          units_needed: units,
          notes: notes || null,
          status: 'pending',
        })
        .select()
        .single();

      if (requestError) throw requestError;

      // Insert donation slots
      if (slots.length > 0) {
        const slotInsert = slots.map(slot => ({
          request_id: requestData.id,
          proposed_by: 'patient',
          slot_time: slot.toISOString(),
        }));

        const { error: slotsError } = await supabase.from('donation_slots').insert(slotInsert);
        if (slotsError) throw slotsError;
      }

      Alert.alert('Success', 'Your blood request has been created successfully', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to create request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <Text style={styles.title}>Create Blood Request</Text>
        <Text style={styles.subtitle}>Request blood donation from nearby donors</Text>
      </View>

      <View style={styles.form}>
        <Picker
          label="Blood Group Needed"
          value={bloodGroup}
          onValueChange={(value) => setBloodGroup(value as BloodGroup)}
          options={BLOOD_GROUPS}
          placeholder="Select blood group"
        />

        <Picker
          label="Urgency Level"
          value={urgency}
          onValueChange={(value) => setUrgency(value as RequestUrgency)}
          options={URGENCY_LEVELS.map(u => u.value)}
          placeholder="Select urgency"
        />

        <Input
          label="Hospital Name"
          value={hospitalName}
          onChangeText={setHospitalName}
          placeholder="Enter hospital name"
        />

        <Input
          label="Hospital Address"
          value={hospitalAddress}
          onChangeText={setHospitalAddress}
          placeholder="Enter full hospital address"
          multiline
          numberOfLines={2}
        />

        <Input
          label="Units Needed"
          value={unitsNeeded}
          onChangeText={setUnitsNeeded}
          placeholder="Number of units"
          keyboardType="numeric"
        />

        <Input
          label="Additional Notes (Optional)"
          value={notes}
          onChangeText={setNotes}
          placeholder="Any additional information"
          multiline
          numberOfLines={3}
        />

        {/* Donation Slots Section */}
        <View style={{ marginVertical: 16 }}>
          <Text style={styles.sectionLabel}>Propose Donation Slots</Text>

          <View style={styles.slotPickerButtons}>
            <Button
              title="Pick Date"
              onPress={() => {
                setPickerMode('date');
                setShowPicker(true);
              }}
              style={styles.slotButton}
            />
            <Button
              title="Pick Time"
              onPress={() => {
                setPickerMode('time');
                setShowPicker(true);
              }}
              style={styles.slotButton}
            />
            <Button title="Add Slot" onPress={addSlot} style={styles.slotButton} />
          </View>

          {showPicker && (
            <DateTimePicker
              value={currentSlot}
              mode={pickerMode}
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              minimumDate={new Date()}
              onChange={(event, selectedDate) => {
                if (selectedDate) setCurrentSlot(selectedDate);
                if (Platform.OS === 'android') setShowPicker(false);
              }}
              onTouchCancel={() => setShowPicker(false)}
            />
          )}

          {slots.length > 0 && (
            <View style={styles.slotsContainer}>
              {slots.map((slot, idx) => (
                <View key={idx} style={styles.slotItem}>
                  <Text style={styles.slotText}>{slot.toLocaleString()}</Text>
                  <Button
                    title="Delete"
                    onPress={() => {
                      setSlots(slots.filter((_, i) => i !== idx));
                    }}
                    variant="outline"
                    style={styles.deleteButton}
                  />
                </View>
              ))}
            </View>
          )}
        </View>
        <Button title="Create Request" onPress={handleSubmit} loading={loading} />
        <Button title="Cancel" onPress={() => router.back()} variant="outline" />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  contentContainer: { padding: 24, paddingTop: 60 },
  header: { marginBottom: 32 },
  title: { fontSize: 24, fontWeight: '700', color: '#111827', marginBottom: 8 },
  subtitle: { fontSize: 14, color: '#6b7280' },
  form: { width: '100%', gap: 8 },
  sectionLabel: {
  fontWeight: '600',
  fontSize: 16,
  marginBottom: 8,
  color: '#111827',
},

slotPickerButtons: {
  flexDirection: 'row',
  gap: 8,
  marginBottom: 12,
  flexWrap: 'wrap',
},

slotButton: {
  flexGrow: 1,
},

slotsContainer: {
  marginTop: 8,
  borderTopWidth: 1,
  borderColor: '#e5e7eb',
  paddingTop: 8,
},

slotItem: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
  paddingVertical: 6,
  borderBottomWidth: 1,
  borderColor: '#f3f4f6',
},

slotText: {
  fontSize: 14,
  color: '#374151',
},

deleteButton: {
  paddingHorizontal: 12,
  paddingVertical: 4,
  borderRadius: 4,
},

});
