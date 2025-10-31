import { create } from 'zustand';
import { supabase } from '../supabase/client';
import { WorkoutSession, PerformedSet, PlanWithExercises, ScheduledWorkout } from '../../types/database';

interface WorkoutState {
  currentSession: WorkoutSession | null;
  performedSets: PerformedSet[];
  currentExerciseIndex: number;
  currentSetIndex: number;
  intervalRemaining: number;
  isInInterval: boolean;
  scheduledWorkouts: ScheduledWorkout[];

  startWorkout: (plan: PlanWithExercises, scheduledWorkoutId?: string) => Promise<void>;
  completeSet: (exerciseId: string, exerciseName: string, setNumber: number, actualReps?: number, actualSeconds?: number) => Promise<void>;
  nextExercise: () => void;
  nextSet: () => void;
  finishWorkout: () => Promise<void>;
  startInterval: (seconds: number) => void;
  tickInterval: () => void;

  fetchScheduledWorkouts: (startDate: string, endDate: string) => Promise<void>;
  scheduleWorkout: (planId: string, date: string) => Promise<{ error: any }>;
  deleteScheduledWorkout: (id: string) => Promise<{ error: any }>;
}

export const useWorkoutStore = create<WorkoutState>((set, get) => ({
  currentSession: null,
  performedSets: [],
  currentExerciseIndex: 0,
  currentSetIndex: 0,
  intervalRemaining: 0,
  isInInterval: false,
  scheduledWorkouts: [],

  startWorkout: async (plan: PlanWithExercises, scheduledWorkoutId?: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: session, error } = await supabase
      .from('workout_sessions')
      .insert({
        user_id: user.id,
        plan_id: plan.id,
        scheduled_workout_id: scheduledWorkoutId,
        plan_snapshot: plan as any,
        started_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (!error && session) {
      set({
        currentSession: session,
        performedSets: [],
        currentExerciseIndex: 0,
        currentSetIndex: 0,
        intervalRemaining: 0,
        isInInterval: false,
      });
    }
  },

  completeSet: async (exerciseId: string, exerciseName: string, setNumber: number, actualReps?: number, actualSeconds?: number) => {
    const session = get().currentSession;
    if (!session) return;

    const { data, error } = await supabase
      .from('performed_sets')
      .insert({
        workout_session_id: session.id,
        exercise_id: exerciseId,
        exercise_name: exerciseName,
        set_number: setNumber,
        actual_reps: actualReps,
        actual_seconds: actualSeconds,
        completed_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (!error && data) {
      set({ performedSets: [...get().performedSets, data] });
    }
  },

  nextExercise: () => {
    set({
      currentExerciseIndex: get().currentExerciseIndex + 1,
      currentSetIndex: 0,
    });
  },

  nextSet: () => {
    set({
      currentSetIndex: get().currentSetIndex + 1,
    });
  },

  finishWorkout: async () => {
    const session = get().currentSession;
    if (!session) return;

    await supabase
      .from('workout_sessions')
      .update({ finished_at: new Date().toISOString() })
      .eq('id', session.id);

    set({
      currentSession: null,
      performedSets: [],
      currentExerciseIndex: 0,
      currentSetIndex: 0,
      intervalRemaining: 0,
      isInInterval: false,
    });
  },

  startInterval: (seconds: number) => {
    set({
      intervalRemaining: seconds,
      isInInterval: true,
    });
  },

  tickInterval: () => {
    const remaining = get().intervalRemaining;
    if (remaining > 0) {
      set({ intervalRemaining: remaining - 1 });
    } else {
      set({ isInInterval: false });
    }
  },

  fetchScheduledWorkouts: async (startDate: string, endDate: string) => {
    const { data, error } = await supabase
      .from('scheduled_workouts')
      .select('*, plans(*)')
      .gte('scheduled_at', startDate)
      .lte('scheduled_at', endDate)
      .order('scheduled_at', { ascending: true });

    if (!error && data) {
      set({ scheduledWorkouts: data as ScheduledWorkout[] });
    }
  },

  scheduleWorkout: async (planId: string, date: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Not authenticated' };

    const { error } = await supabase
      .from('scheduled_workouts')
      .insert({
        plan_id: planId,
        user_id: user.id,
        scheduled_at: date,
      });

    if (!error) {
      // Refresh scheduled workouts
      const today = new Date();
      const nextMonth = new Date(today);
      nextMonth.setMonth(today.getMonth() + 1);
      await get().fetchScheduledWorkouts(
        today.toISOString().split('T')[0],
        nextMonth.toISOString().split('T')[0]
      );
    }

    return { error };
  },

  deleteScheduledWorkout: async (id: string) => {
    const { error } = await supabase
      .from('scheduled_workouts')
      .delete()
      .eq('id', id);

    if (!error) {
      set({
        scheduledWorkouts: get().scheduledWorkouts.filter(sw => sw.id !== id)
      });
    }

    return { error };
  },
}));
