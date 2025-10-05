import { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';

export default function Index() {
  const { user, profile, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.replace('/auth/login');
      } else if (!profile) {
        router.replace('/onboarding/role-select');
      } else if (!profile.onboarding_completed) {
        if (profile.role === 'donor') {
          router.replace('/onboarding/donor-profile');
        } else if (profile.role === 'patient') {
          router.replace('/onboarding/patient-profile');
        }
      } else {
        router.replace('/(tabs)');
      }
    }
  }, [user, profile, loading]);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#dc2626" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
});
