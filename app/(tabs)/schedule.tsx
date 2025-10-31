import { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Modal, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useWorkoutStore } from '../../lib/store/workoutStore';
import { usePlanStore } from '../../lib/store/planStore';

export default function ScheduleScreen() {
  const router = useRouter();
  const { scheduledWorkouts, fetchScheduledWorkouts, scheduleWorkout, deleteScheduledWorkout } = useWorkoutStore();
  const { plans, fetchPlans } = usePlanStore();
  const [showModal, setShowModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');

  useEffect(() => {
    const today = new Date();
    const nextMonth = new Date(today);
    nextMonth.setMonth(today.getMonth() + 1);

    fetchScheduledWorkouts(
      today.toISOString().split('T')[0],
      nextMonth.toISOString().split('T')[0]
    );
    fetchPlans();
  }, []);

  const handleAddWorkout = (date: string) => {
    setSelectedDate(date);
    setShowModal(true);
  };

  const handleSchedulePlan = async (planId: string) => {
    const { error } = await scheduleWorkout(planId, selectedDate);
    if (error) {
      Alert.alert('Error', 'Failed to schedule workout');
    } else {
      setShowModal(false);
    }
  };

  const handleDeleteScheduled = (id: string) => {
    Alert.alert(
      'Delete Scheduled Workout',
      'Are you sure you want to remove this from your schedule?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteScheduledWorkout(id),
        },
      ]
    );
  };

  const handleStartWorkout = (scheduledWorkout: any) => {
    router.push(`/workout/${scheduledWorkout.id}` as any);
  };

  const renderScheduledItem = ({ item }: any) => (
    <View style={styles.scheduleCard}>
      <View style={styles.dateContainer}>
        <Text style={styles.dateText}>
          {new Date(item.scheduled_at).toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
          })}
        </Text>
      </View>
      <View style={styles.workoutInfo}>
        <Text style={styles.planName}>{item.plans?.name || 'Unknown Plan'}</Text>
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.startButton}
            onPress={() => handleStartWorkout(item)}
          >
            <Ionicons name="play" size={20} color="#fff" />
            <Text style={styles.startButtonText}>Start</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.deleteIcon}
            onPress={() => handleDeleteScheduled(item.id)}
          >
            <Ionicons name="trash-outline" size={20} color="#FF3B30" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {scheduledWorkouts.length === 0 ? (
        <View style={styles.centerContainer}>
          <Ionicons name="calendar-outline" size={64} color="#ccc" />
          <Text style={styles.emptyText}>No scheduled workouts</Text>
          <Text style={styles.emptySubtext}>
            Schedule your workouts to stay on track
          </Text>
        </View>
      ) : (
        <FlatList
          data={scheduledWorkouts}
          renderItem={renderScheduledItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
        />
      )}

      <TouchableOpacity
        style={styles.fab}
        onPress={() => handleAddWorkout(new Date().toISOString().split('T')[0])}
      >
        <Ionicons name="add" size={32} color="#fff" />
      </TouchableOpacity>

      <Modal
        visible={showModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select a Plan</Text>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <Ionicons name="close" size={28} color="#333" />
              </TouchableOpacity>
            </View>
            <FlatList
              data={plans}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.planItem}
                  onPress={() => handleSchedulePlan(item.id)}
                >
                  <Text style={styles.planItemName}>{item.name}</Text>
                  <Text style={styles.planItemExercises}>
                    {item.exercises.length} exercises
                  </Text>
                </TouchableOpacity>
              )}
              keyExtractor={(item) => item.id}
            />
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
    padding: 20,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 16,
    color: '#666',
    marginTop: 8,
  },
  listContent: {
    padding: 16,
  },
  scheduleCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 12,
    padding: 16,
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  dateContainer: {
    marginRight: 16,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 80,
  },
  dateText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
  },
  workoutInfo: {
    flex: 1,
  },
  planName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  startButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#34C759',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
  },
  startButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  deleteIcon: {
    padding: 8,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 8,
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
    maxHeight: '70%',
    paddingBottom: 20,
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
  planItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  planItemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  planItemExercises: {
    fontSize: 14,
    color: '#666',
  },
});
