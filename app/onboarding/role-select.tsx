import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Droplet, Heart } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/Button';
import { UserRole } from '@/lib/types';

export default function RoleSelect() {
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(false);
  const { user, refreshProfile } = useAuth();
  const router = useRouter();

  const handleContinue = async () => {
    if (!selectedRole || !user) return;

    setLoading(true);
    try {
      const { error } = await supabase.from('profiles').insert({
        id: user.id,
        role: selectedRole,
        name: '',
        phone: '',
        email: user.email || '',
        onboarding_completed: false,
      });

      if (error) throw error;

      await refreshProfile();

      if (selectedRole === 'donor') {
        router.replace('/onboarding/donor-profile');
      } else if (selectedRole === 'patient') {
        router.replace('/onboarding/patient-profile');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to save role');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Choose Your Role</Text>
        <Text style={styles.subtitle}>Select how you want to help the community</Text>
      </View>

      <View style={styles.rolesContainer}>
        <TouchableOpacity
          style={[styles.roleCard, selectedRole === 'donor' && styles.roleCardSelected]}
          onPress={() => setSelectedRole('donor')}
        >
          <View style={[styles.iconContainer, selectedRole === 'donor' && styles.iconContainerSelected]}>
            <Droplet size={40} color={selectedRole === 'donor' ? '#fff' : '#dc2626'} />
          </View>
          <Text style={styles.roleTitle}>I'm a Donor</Text>
          <Text style={styles.roleDescription}>
            Donate blood and help save lives in your community
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.roleCard, selectedRole === 'patient' && styles.roleCardSelected]}
          onPress={() => setSelectedRole('patient')}
        >
          <View style={[styles.iconContainer, selectedRole === 'patient' && styles.iconContainerSelected]}>
            <Heart size={40} color={selectedRole === 'patient' ? '#fff' : '#dc2626'} />
          </View>
          <Text style={styles.roleTitle}>I Need Blood</Text>
          <Text style={styles.roleDescription}>
            Request blood donations when you or your loved ones need help
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Button
          title="Continue"
          onPress={handleContinue}
          disabled={!selectedRole}
          loading={loading}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 24,
  },
  header: {
    marginTop: 60,
    marginBottom: 48,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
  },
  rolesContainer: {
    flex: 1,
    gap: 20,
  },
  roleCard: {
    borderWidth: 2,
    borderColor: '#e5e7eb',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  roleCardSelected: {
    borderColor: '#dc2626',
    backgroundColor: '#fef2f2',
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#fee2e2',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  iconContainerSelected: {
    backgroundColor: '#dc2626',
  },
  roleTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  roleDescription: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 20,
  },
  footer: {
    paddingBottom: 24,
  },
});
