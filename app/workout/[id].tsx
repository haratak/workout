import { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, TextInput, Modal } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useWorkoutStore } from '../../lib/store/workoutStore';
import { usePlanStore } from '../../lib/store/planStore';
import { ExerciseWithSets } from '../../types/database';

export default function WorkoutSessionScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams(); // scheduled workout id
  const { currentSession, startWorkout, completeSet, finishWorkout, startInterval, tickInterval, intervalRemaining, isInInterval } = useWorkoutStore();
  const { fetchPlanById, currentPlan } = usePlanStore();

  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [currentSetIndex, setCurrentSetIndex] = useState(0);
  const [actualValue, setActualValue] = useState('');
  const [showCompleteModal, setShowCompleteModal] = useState(false);

  useEffect(() => {
    // Load plan and start workout session
    const initWorkout = async () => {
      // In a real app, you'd fetch the scheduled workout first
      // For now, we'll just use a plan directly
      if (currentPlan) {
        await startWorkout(currentPlan, id as string);
      }
    };

    initWorkout();
  }, []);

  useEffect(() => {
    // Timer interval
    let timer: NodeJS.Timeout;
    if (isInInterval && intervalRemaining > 0) {
      timer = setInterval(() => {
        tickInterval();
      }, 1000);
    }

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isInInterval, intervalRemaining]);

  if (!currentSession || !currentPlan) {
    return (
      <View style={styles.centerContainer}>
        <Text>Loading workout...</Text>
      </View>
    );
  }

  const exercises = currentPlan.exercises;
  const currentExercise: ExerciseWithSets | undefined = exercises[currentExerciseIndex];
  const currentSet = currentExercise?.sets[currentSetIndex];

  if (!currentExercise || !currentSet) {
    // Workout complete
    return (
      <View style={styles.centerContainer}>
        <Ionicons name="checkmark-circle" size={80} color="#34C759" />
        <Text style={styles.completeTitle}>Workout Complete!</Text>
        <Text style={styles.completeText}>
          Great job! You've completed all exercises.
        </Text>
        <TouchableOpacity
          style={styles.finishButton}
          onPress={async () => {
            await finishWorkout();
            router.replace('/(tabs)/history');
          }}
        >
          <Text style={styles.finishButtonText}>Finish & View History</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleCompleteSet = async () => {
    const value = parseInt(actualValue) || (currentExercise.type === 'rep' ? currentSet.target_reps : currentSet.target_seconds);

    await completeSet(
      currentExercise.id,
      currentExercise.name,
      currentSet.set_number,
      currentExercise.type === 'rep' ? value : undefined,
      currentExercise.type === 'time' ? value : undefined
    );

    // Move to next set or exercise
    if (currentSetIndex < currentExercise.sets.length - 1) {
      // More sets in current exercise
      setCurrentSetIndex(currentSetIndex + 1);
      setActualValue('');

      // Start set interval
      const intervalSeconds = currentExercise.set_interval || currentPlan.default_set_interval;
      startInterval(intervalSeconds);
    } else {
      // Move to next exercise
      if (currentExerciseIndex < exercises.length - 1) {
        setCurrentExerciseIndex(currentExerciseIndex + 1);
        setCurrentSetIndex(0);
        setActualValue('');

        // Start exercise interval
        startInterval(currentPlan.default_exercise_interval);
      } else {
        // All done
        setShowCompleteModal(true);
      }
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <View style={styles.container}>
      {/* Progress */}
      <View style={styles.progressBar}>
        <View
          style={[
            styles.progressFill,
            {
              width: `${((currentExerciseIndex * 100) / exercises.length)}%`,
            },
          ]}
        />
      </View>

      {/* Exercise Info */}
      <View style={styles.header}>
        <Text style={styles.exerciseCount}>
          Exercise {currentExerciseIndex + 1} of {exercises.length}
        </Text>
        <Text style={styles.exerciseName}>{currentExercise.name}</Text>
        <Text style={styles.setInfo}>
          Set {currentSet.set_number} of {currentExercise.sets.length}
        </Text>
      </View>

      {/* Interval Timer */}
      {isInInterval ? (
        <View style={styles.intervalContainer}>
          <Ionicons name="time" size={64} color="#FF9500" />
          <Text style={styles.intervalTitle}>Rest Time</Text>
          <Text style={styles.intervalTimer}>{formatTime(intervalRemaining)}</Text>
          <TouchableOpacity
            style={styles.skipButton}
            onPress={() => {
              startInterval(0);
            }}
          >
            <Text style={styles.skipButtonText}>Skip Rest</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          {/* Target */}
          <View style={styles.targetContainer}>
            <Text style={styles.targetLabel}>Target</Text>
            <Text style={styles.targetValue}>
              {currentSet.target_reps || currentSet.target_seconds}{' '}
              {currentExercise.type === 'rep' ? 'reps' : 'seconds'}
            </Text>
          </View>

          {/* Actual Input */}
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>
              Actual {currentExercise.type === 'rep' ? 'Reps' : 'Seconds'}
            </Text>
            <TextInput
              style={styles.input}
              placeholder={(currentSet.target_reps || currentSet.target_seconds)?.toString()}
              value={actualValue}
              onChangeText={setActualValue}
              keyboardType="number-pad"
            />
          </View>

          {/* Complete Button */}
          <TouchableOpacity
            style={styles.completeButton}
            onPress={handleCompleteSet}
          >
            <Text style={styles.completeButtonText}>Complete Set</Text>
            <Ionicons name="checkmark" size={24} color="#fff" />
          </TouchableOpacity>
        </>
      )}

      {/* Quit Button */}
      <TouchableOpacity
        style={styles.quitButton}
        onPress={() => {
          Alert.alert(
            'Quit Workout',
            'Are you sure you want to quit? Your progress will be saved.',
            [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Quit',
                style: 'destructive',
                onPress: async () => {
                  await finishWorkout();
                  router.back();
                },
              },
            ]
          );
        }}
      >
        <Text style={styles.quitButtonText}>Quit Workout</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  progressBar: {
    height: 4,
    backgroundColor: '#eee',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#007AFF',
  },
  header: {
    padding: 24,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  exerciseCount: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  exerciseName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  setInfo: {
    fontSize: 16,
    color: '#666',
  },
  intervalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  intervalTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
  },
  intervalTimer: {
    fontSize: 72,
    fontWeight: 'bold',
    color: '#FF9500',
    marginTop: 24,
  },
  skipButton: {
    marginTop: 32,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  skipButtonText: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
  },
  targetContainer: {
    padding: 24,
    alignItems: 'center',
  },
  targetLabel: {
    fontSize: 16,
    color: '#666',
    marginBottom: 8,
  },
  targetValue: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  inputContainer: {
    padding: 24,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#f9f9f9',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    padding: 20,
    fontSize: 24,
    textAlign: 'center',
  },
  completeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#34C759',
    margin: 24,
    padding: 20,
    borderRadius: 12,
    gap: 8,
  },
  completeButtonText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '600',
  },
  quitButton: {
    marginHorizontal: 24,
    marginBottom: 24,
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FF3B30',
    alignItems: 'center',
  },
  quitButtonText: {
    color: '#FF3B30',
    fontSize: 16,
    fontWeight: '600',
  },
  completeTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 24,
  },
  completeText: {
    fontSize: 18,
    color: '#666',
    marginTop: 12,
    textAlign: 'center',
  },
  finishButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 32,
  },
  finishButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});
