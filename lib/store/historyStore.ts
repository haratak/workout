import { create } from 'zustand';
import { supabase } from '../supabase/client';
import { WorkoutSession, PerformedSet, WorkoutSessionWithSets } from '../../types/database';

interface HistoryState {
  sessions: WorkoutSessionWithSets[];
  loading: boolean;
  fetchHistory: (startDate?: string, endDate?: string) => Promise<void>;
  getSessionById: (id: string) => Promise<WorkoutSessionWithSets | null>;
  getStatsByExercise: (exerciseName: string) => Promise<{
    totalSessions: number;
    avgReps: number;
    maxReps: number;
    totalTime: number;
  }>;
}

export const useHistoryStore = create<HistoryState>((set, get) => ({
  sessions: [],
  loading: false,

  fetchHistory: async (startDate?: string, endDate?: string) => {
    set({ loading: true });

    let query = supabase
      .from('workout_sessions')
      .select(`
        *,
        performed_sets (*)
      `)
      .not('finished_at', 'is', null)
      .order('started_at', { ascending: false });

    if (startDate) {
      query = query.gte('started_at', startDate);
    }
    if (endDate) {
      query = query.lte('started_at', endDate);
    }

    const { data, error } = await query;

    if (!error && data) {
      const sessionsWithSets = data.map(session => ({
        ...session,
        performed_sets: session.performed_sets || []
      })) as WorkoutSessionWithSets[];

      set({ sessions: sessionsWithSets, loading: false });
    } else {
      set({ loading: false });
    }
  },

  getSessionById: async (id: string) => {
    const { data, error } = await supabase
      .from('workout_sessions')
      .select(`
        *,
        performed_sets (*)
      `)
      .eq('id', id)
      .single();

    if (!error && data) {
      return {
        ...data,
        performed_sets: data.performed_sets || []
      } as WorkoutSessionWithSets;
    }

    return null;
  },

  getStatsByExercise: async (exerciseName: string) => {
    const { data, error } = await supabase
      .from('performed_sets')
      .select('*')
      .eq('exercise_name', exerciseName);

    if (!error && data) {
      const sessions = new Set(data.map(s => s.workout_session_id)).size;
      const reps = data.filter(s => s.actual_reps !== null).map(s => s.actual_reps!);
      const times = data.filter(s => s.actual_seconds !== null).map(s => s.actual_seconds!);

      return {
        totalSessions: sessions,
        avgReps: reps.length > 0 ? reps.reduce((a, b) => a + b, 0) / reps.length : 0,
        maxReps: reps.length > 0 ? Math.max(...reps) : 0,
        totalTime: times.reduce((a, b) => a + b, 0),
      };
    }

    return {
      totalSessions: 0,
      avgReps: 0,
      maxReps: 0,
      totalTime: 0,
    };
  },
}));
