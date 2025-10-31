import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { usePlanStore } from '../../lib/store/planStore';

export default function CreatePlanScreen() {
  const router = useRouter();
  const { createPlan } = usePlanStore();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [defaultSetInterval, setDefaultSetInterval] = useState('60');
  const [defaultExerciseInterval, setDefaultExerciseInterval] = useState('120');

  const handleCreate = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter a plan name');
      return;
    }

    const { data, error } = await createPlan({
      name: name.trim(),
      description: description.trim() || null,
      default_set_interval: parseInt(defaultSetInterval) || 60,
      default_exercise_interval: parseInt(defaultExerciseInterval) || 120,
    });

    if (error) {
      Alert.alert('Error', 'Failed to create plan');
    } else if (data) {
      Alert.alert('Success', 'Plan created successfully', [
        {
          text: 'OK',
          onPress: () => router.back(),
        },
      ]);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.label}>Plan Name *</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g., Full Body Workout"
          value={name}
          onChangeText={setName}
        />

        <Text style={styles.label}>Description</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Describe your workout plan..."
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={4}
        />

        <Text style={styles.label}>Default Set Interval (seconds)</Text>
        <TextInput
          style={styles.input}
          placeholder="60"
          value={defaultSetInterval}
          onChangeText={setDefaultSetInterval}
          keyboardType="number-pad"
        />

        <Text style={styles.label}>Default Exercise Interval (seconds)</Text>
        <TextInput
          style={styles.input}
          placeholder="120"
          value={defaultExerciseInterval}
          onChangeText={setDefaultExerciseInterval}
          keyboardType="number-pad"
        />

        <View style={styles.infoBox}>
          <Ionicons name="information-circle-outline" size={20} color="#007AFF" />
          <Text style={styles.infoText}>
            You can add exercises to this plan after creating it
          </Text>
        </View>

        <TouchableOpacity style={styles.createButton} onPress={handleCreate}>
          <Text style={styles.createButtonText}>Create Plan</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F1FF',
    padding: 12,
    borderRadius: 8,
    marginTop: 24,
    gap: 8,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#007AFF',
  },
  createButton: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 32,
  },
  createButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});
