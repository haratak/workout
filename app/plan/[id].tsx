import { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, Modal, TextInput } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { usePlanStore } from '../../lib/store/planStore';

export default function PlanDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { currentPlan, fetchPlanById, addExercise, deleteExercise, addSet } = usePlanStore();

  const [showExerciseModal, setShowExerciseModal] = useState(false);
  const [exerciseName, setExerciseName] = useState('');
  const [exerciseType, setExerciseType] = useState<'rep' | 'time'>('rep');
  const [numSets, setNumSets] = useState('3');
  const [targetValue, setTargetValue] = useState('10');

  useEffect(() => {
    if (id) {
      fetchPlanById(id as string);
    }
  }, [id]);

  const handleAddExercise = async () => {
    if (!exerciseName.trim()) {
      Alert.alert('Error', 'Please enter an exercise name');
      return;
    }

    const { data: exercise, error } = await addExercise(id as string, {
      name: exerciseName.trim(),
      type: exerciseType,
      set_interval: null,
      order_index: currentPlan?.exercises.length || 0,
    });

    if (error) {
      Alert.alert('Error', 'Failed to add exercise');
      return;
    }

    if (exercise) {
      // Add sets
      const setsCount = parseInt(numSets) || 3;
      const target = parseInt(targetValue) || 10;

      for (let i = 0; i < setsCount; i++) {
        await addSet(exercise.id, {
          set_number: i + 1,
          target_reps: exerciseType === 'rep' ? target : null,
          target_seconds: exerciseType === 'time' ? target : null,
        });
      }

      setShowExerciseModal(false);
      setExerciseName('');
      setNumSets('3');
      setTargetValue('10');
    }
  };

  const handleDeleteExercise = (exerciseId: string, exerciseName: string) => {
    Alert.alert(
      'Delete Exercise',
      `Remove "${exerciseName}" from this plan?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteExercise(exerciseId),
        },
      ]
    );
  };

  if (!currentPlan) {
    return (
      <View style={styles.centerContainer}>
        <Text>Loading plan...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>{currentPlan.name}</Text>
          {currentPlan.description && (
            <Text style={styles.description}>{currentPlan.description}</Text>
          )}
        </View>

        <View style={styles.intervals}>
          <View style={styles.intervalItem}>
            <Ionicons name="time-outline" size={20} color="#666" />
            <Text style={styles.intervalText}>
              Set interval: {currentPlan.default_set_interval}s
            </Text>
          </View>
          <View style={styles.intervalItem}>
            <Ionicons name="timer-outline" size={20} color="#666" />
            <Text style={styles.intervalText}>
              Exercise interval: {currentPlan.default_exercise_interval}s
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Exercises</Text>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => setShowExerciseModal(true)}
            >
              <Ionicons name="add" size={24} color="#007AFF" />
            </TouchableOpacity>
          </View>

          {currentPlan.exercises.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="fitness-outline" size={48} color="#ccc" />
              <Text style={styles.emptyText}>No exercises yet</Text>
              <Text style={styles.emptySubtext}>
                Add exercises to build your workout plan
              </Text>
            </View>
          ) : (
            currentPlan.exercises.map((exercise, index) => (
              <View key={exercise.id} style={styles.exerciseCard}>
                <View style={styles.exerciseHeader}>
                  <Text style={styles.exerciseNumber}>{index + 1}</Text>
                  <View style={styles.exerciseInfo}>
                    <Text style={styles.exerciseName}>{exercise.name}</Text>
                    <Text style={styles.exerciseType}>
                      {exercise.type === 'rep' ? 'Reps' : 'Time'} • {exercise.sets.length} sets
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => handleDeleteExercise(exercise.id, exercise.name)}
                  >
                    <Ionicons name="trash-outline" size={20} color="#FF3B30" />
                  </TouchableOpacity>
                </View>

                <View style={styles.sets}>
                  {exercise.sets.map((set) => (
                    <View key={set.id} style={styles.setItem}>
                      <Text style={styles.setText}>
                        Set {set.set_number}: {set.target_reps || set.target_seconds}{' '}
                        {exercise.type === 'rep' ? 'reps' : 'sec'}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      <Modal
        visible={showExerciseModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowExerciseModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Exercise</Text>
              <TouchableOpacity onPress={() => setShowExerciseModal(false)}>
                <Ionicons name="close" size={28} color="#333" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <Text style={styles.label}>Exercise Name</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., Bench Press"
                value={exerciseName}
                onChangeText={setExerciseName}
              />

              <Text style={styles.label}>Type</Text>
              <View style={styles.typeButtons}>
                <TouchableOpacity
                  style={[
                    styles.typeButton,
                    exerciseType === 'rep' && styles.typeButtonActive,
                  ]}
                  onPress={() => setExerciseType('rep')}
                >
                  <Text
                    style={[
                      styles.typeButtonText,
                      exerciseType === 'rep' && styles.typeButtonTextActive,
                    ]}
                  >
                    Reps
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.typeButton,
                    exerciseType === 'time' && styles.typeButtonActive,
                  ]}
                  onPress={() => setExerciseType('time')}
                >
                  <Text
                    style={[
                      styles.typeButtonText,
                      exerciseType === 'time' && styles.typeButtonTextActive,
                    ]}
                  >
                    Time
                  </Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.label}>Number of Sets</Text>
              <TextInput
                style={styles.input}
                placeholder="3"
                value={numSets}
                onChangeText={setNumSets}
                keyboardType="number-pad"
              />

              <Text style={styles.label}>
                Target {exerciseType === 'rep' ? 'Reps' : 'Seconds'}
              </Text>
              <TextInput
                style={styles.input}
                placeholder="10"
                value={targetValue}
                onChangeText={setTargetValue}
                keyboardType="number-pad"
              />

              <TouchableOpacity
                style={styles.submitButton}
                onPress={handleAddExercise}
              >
                <Text style={styles.submitButtonText}>Add Exercise</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    color: '#666',
  },
  intervals: {
    backgroundColor: '#fff',
    padding: 16,
    marginTop: 8,
    flexDirection: 'row',
    gap: 16,
  },
  intervalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  intervalText: {
    fontSize: 14,
    color: '#666',
  },
  section: {
    marginTop: 16,
    padding: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
  },
  addButton: {
    padding: 4,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
  },
  exerciseCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  exerciseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  exerciseNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#007AFF',
    color: '#fff',
    textAlign: 'center',
    lineHeight: 32,
    fontWeight: '600',
    fontSize: 16,
    marginRight: 12,
  },
  exerciseInfo: {
    flex: 1,
  },
  exerciseName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  exerciseType: {
    fontSize: 14,
    color: '#666',
  },
  sets: {
    paddingLeft: 44,
  },
  setItem: {
    paddingVertical: 4,
  },
  setText: {
    fontSize: 14,
    color: '#666',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
  },
  modalBody: {
    padding: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    backgroundColor: '#f9f9f9',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  typeButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  typeButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  typeButtonActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  typeButtonText: {
    fontSize: 16,
    color: '#333',
  },
  typeButtonTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  submitButton: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 20,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
