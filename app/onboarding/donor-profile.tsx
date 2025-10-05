import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import * as Location from 'expo-location';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { Input } from '@/components/Input';
import { Button } from '@/components/Button';
import { Picker } from '@/components/Picker';
import { ImagePicker } from '@/components/ImagePicker';
import { BLOOD_GROUPS } from '@/lib/constants';
import { BloodGroup } from '@/lib/types';

export default function DonorProfile() {
  const { user, profile, refreshProfile } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup | ''>('');
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null);
  const [aadhaarPhoto, setAadhaarPhoto] = useState<string | null>(null);
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);

  useEffect(() => {
    getLocation();
  }, []);

  const getLocation = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Location access is needed to find nearby blood requests');
      return;
    }

    const loc = await Location.getCurrentPositionAsync({});
    setLocation({
      latitude: loc.coords.latitude,
      longitude: loc.coords.longitude,
    });
  };

  const handleSubmit = async () => {
    if (!name || !phone || !address || !bloodGroup) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    if (!location) {
      Alert.alert('Error', 'Location is required. Please enable location access');
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          name,
          phone,
          address,
          blood_group: bloodGroup,
          latitude: location.latitude,
          longitude: location.longitude,
        })
        .eq('id', user?.id);

      if (error) throw error;

      await refreshProfile();
      router.replace('/onboarding/donor-quiz');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to save profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <Text style={styles.title}>Complete Your Donor Profile</Text>
        <Text style={styles.subtitle}>Help us verify your identity and eligibility</Text>
      </View>

      <View style={styles.form}>
        <Input
          label="Full Name"
          value={name}
          onChangeText={setName}
          placeholder="Enter your full name"
        />

        <Input
          label="Phone Number"
          value={phone}
          onChangeText={setPhone}
          placeholder="Enter your phone number"
          keyboardType="phone-pad"
        />

        <Picker
          label="Blood Group"
          value={bloodGroup}
          onValueChange={(value) => setBloodGroup(value as BloodGroup)}
          options={BLOOD_GROUPS}
          placeholder="Select your blood group"
        />

        <Input
          label="Address"
          value={address}
          onChangeText={setAddress}
          placeholder="Enter your address"
          multiline
          numberOfLines={3}
        />

        <ImagePicker
          label="Profile Photo"
          imageUri={profilePhoto}
          onImageSelected={setProfilePhoto}
          aspectRatio={[1, 1]}
        />

        <ImagePicker
          label="Aadhaar Card"
          imageUri={aadhaarPhoto}
          onImageSelected={setAadhaarPhoto}
        />

        <Text style={styles.note}>
          Your Aadhaar details are encrypted and only used for verification purposes.
        </Text>

        <Button title="Continue" onPress={handleSubmit} loading={loading} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  contentContainer: {
    padding: 24,
    paddingTop: 60,
  },
  header: {
    marginBottom: 32,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#6b7280',
  },
  form: {
    width: '100%',
  },
  note: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 16,
    fontStyle: 'italic',
  },
});
