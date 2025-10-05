import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Check, X } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/Button';
import { DONOR_ELIGIBILITY_QUIZ } from '@/lib/constants';
import { evaluateQuizEligibility, calculateNextEligibleDate } from '@/lib/utils';

export default function DonorQuiz() {
  const { user, refreshProfile } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [answers, setAnswers] = useState<Record<string, boolean>>({});

  const handleAnswer = (questionId: string, answer: boolean) => {
    setAnswers((prev) => ({ ...prev, [questionId]: answer }));
  };

  const handleSubmit = async () => {
    const allAnswered = DONOR_ELIGIBILITY_QUIZ.filter(q => q.required).every(
      (question) => answers[question.id] !== undefined
    );

    if (!allAnswered) {
      Alert.alert('Incomplete', 'Please answer all required questions');
      return;
    }

    const eligible = evaluateQuizEligibility(answers);
    const now = new Date();
    const nextEligibleDate = eligible ? null : calculateNextEligibleDate(now);

    setLoading(true);
    try {
      const { error: eligibilityError } = await supabase.from('donor_eligibility').insert({
        donor_id: user?.id,
        last_quiz_date: now.toISOString(),
        eligible,
        quiz_answers: answers,
        next_eligible_date: nextEligibleDate?.toISOString(),
      });

      if (eligibilityError) throw eligibilityError;

      const { error: profileError } = await supabase
        .from('profiles')
        .update({ onboarding_completed: true })
        .eq('id', user?.id);

      if (profileError) throw profileError;

      await refreshProfile();

      if (eligible) {
        Alert.alert('Success', 'You are eligible to donate blood!', [
          { text: 'OK', onPress: () => router.replace('/(tabs)') },
        ]);
      } else {
        Alert.alert(
          'Not Eligible',
          'Based on your responses, you are not currently eligible to donate. Please retake the quiz when circumstances change.',
          [{ text: 'OK', onPress: () => router.replace('/(tabs)') }]
        );
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to save quiz results');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <Text style={styles.title}>Eligibility Quiz</Text>
        <Text style={styles.subtitle}>
          Answer these questions to determine your eligibility to donate blood
        </Text>
      </View>

      <View style={styles.questionsContainer}>
        {DONOR_ELIGIBILITY_QUIZ.map((question, index) => (
          <View key={question.id} style={styles.questionCard}>
            <Text style={styles.questionNumber}>Question {index + 1}</Text>
            <Text style={styles.questionText}>
              {question.question}
              {question.required && <Text style={styles.required}> *</Text>}
            </Text>
            <View style={styles.answersRow}>
              <TouchableOpacity
                style={[
                  styles.answerButton,
                  answers[question.id] === true && styles.answerButtonYes,
                ]}
                onPress={() => handleAnswer(question.id, true)}
              >
                <Check
                  size={20}
                  color={answers[question.id] === true ? '#fff' : '#10b981'}
                />
                <Text
                  style={[
                    styles.answerText,
                    answers[question.id] === true && styles.answerTextSelected,
                  ]}
                >
                  Yes
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.answerButton,
                  answers[question.id] === false && styles.answerButtonNo,
                ]}
                onPress={() => handleAnswer(question.id, false)}
              >
                <X size={20} color={answers[question.id] === false ? '#fff' : '#ef4444'} />
                <Text
                  style={[
                    styles.answerText,
                    answers[question.id] === false && styles.answerTextSelected,
                  ]}
                >
                  No
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.footer}>
        <Button title="Submit" onPress={handleSubmit} loading={loading} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  contentContainer: {
    padding: 24,
    paddingTop: 60,
  },
  header: {
    marginBottom: 24,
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
    lineHeight: 20,
  },
  questionsContainer: {
    gap: 16,
    marginBottom: 24,
  },
  questionCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  questionNumber: {
    fontSize: 12,
    fontWeight: '600',
    color: '#dc2626',
    marginBottom: 8,
  },
  questionText: {
    fontSize: 16,
    color: '#111827',
    marginBottom: 16,
    lineHeight: 22,
  },
  required: {
    color: '#dc2626',
  },
  answersRow: {
    flexDirection: 'row',
    gap: 12,
  },
  answerButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    gap: 8,
  },
  answerButtonYes: {
    backgroundColor: '#10b981',
    borderColor: '#10b981',
  },
  answerButtonNo: {
    backgroundColor: '#ef4444',
    borderColor: '#ef4444',
  },
  answerText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6b7280',
  },
  answerTextSelected: {
    color: '#fff',
  },
  footer: {
    paddingBottom: 24,
  },
});
