import { create } from 'zustand';
import { supabase } from '../supabase/client';
import { Plan, Exercise, Set, PlanWithExercises, ExerciseWithSets } from '../../types/database';

interface PlanState {
  plans: PlanWithExercises[];
  currentPlan: PlanWithExercises | null;
  loading: boolean;
  fetchPlans: () => Promise<void>;
  fetchPlanById: (id: string) => Promise<void>;
  createPlan: (plan: Partial<Plan>) => Promise<{ data: Plan | null; error: any }>;
  updatePlan: (id: string, updates: Partial<Plan>) => Promise<{ error: any }>;
  deletePlan: (id: string) => Promise<{ error: any }>;
  addExercise: (planId: string, exercise: Partial<Exercise>) => Promise<{ data: Exercise | null; error: any }>;
  updateExercise: (id: string, updates: Partial<Exercise>) => Promise<{ error: any }>;
  deleteExercise: (id: string) => Promise<{ error: any }>;
  addSet: (exerciseId: string, set: Partial<Set>) => Promise<{ data: Set | null; error: any }>;
  updateSet: (id: string, updates: Partial<Set>) => Promise<{ error: any }>;
  deleteSet: (id: string) => Promise<{ error: any }>;
}

export const usePlanStore = create<PlanState>((set, get) => ({
  plans: [],
  currentPlan: null,
  loading: false,

  fetchPlans: async () => {
    set({ loading: true });

    const { data: plans, error } = await supabase
      .from('plans')
      .select(`
        *,
        exercises (
          *,
          sets (*)
        )
      `)
      .order('created_at', { ascending: false });

    if (!error && plans) {
      const plansWithExercises = plans.map(plan => ({
        ...plan,
        exercises: (plan.exercises || []).map((ex: any) => ({
          ...ex,
          sets: ex.sets || []
        }))
      })) as PlanWithExercises[];

      set({ plans: plansWithExercises, loading: false });
    } else {
      set({ loading: false });
    }
  },

  fetchPlanById: async (id: string) => {
    set({ loading: true });

    const { data: plan, error } = await supabase
      .from('plans')
      .select(`
        *,
        exercises (
          *,
          sets (*)
        )
      `)
      .eq('id', id)
      .single();

    if (!error && plan) {
      const planWithExercises = {
        ...plan,
        exercises: (plan.exercises || []).map((ex: any) => ({
          ...ex,
          sets: ex.sets || []
        }))
      } as PlanWithExercises;

      set({ currentPlan: planWithExercises, loading: false });
    } else {
      set({ loading: false });
    }
  },

  createPlan: async (planData: Partial<Plan>) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { data: null, error: 'Not authenticated' };

    const { data, error } = await supabase
      .from('plans')
      .insert({
        ...planData,
        user_id: user.id,
      })
      .select()
      .single();

    if (!error && data) {
      await get().fetchPlans();
    }

    return { data, error };
  },

  updatePlan: async (id: string, updates: Partial<Plan>) => {
    const { error } = await supabase
      .from('plans')
      .update(updates)
      .eq('id', id);

    if (!error) {
      await get().fetchPlans();
      if (get().currentPlan?.id === id) {
        await get().fetchPlanById(id);
      }
    }

    return { error };
  },

  deletePlan: async (id: string) => {
    const { error } = await supabase
      .from('plans')
      .delete()
      .eq('id', id);

    if (!error) {
      await get().fetchPlans();
      if (get().currentPlan?.id === id) {
        set({ currentPlan: null });
      }
    }

    return { error };
  },

  addExercise: async (planId: string, exerciseData: Partial<Exercise>) => {
    // Get the current max order_index
    const { data: exercises } = await supabase
      .from('exercises')
      .select('order_index')
      .eq('plan_id', planId)
      .order('order_index', { ascending: false })
      .limit(1);

    const maxOrder = exercises && exercises.length > 0 ? exercises[0].order_index : -1;

    const { data, error } = await supabase
      .from('exercises')
      .insert({
        ...exerciseData,
        plan_id: planId,
        order_index: exerciseData.order_index ?? maxOrder + 1,
      })
      .select()
      .single();

    if (!error && data) {
      await get().fetchPlanById(planId);
    }

    return { data, error };
  },

  updateExercise: async (id: string, updates: Partial<Exercise>) => {
    const { error } = await supabase
      .from('exercises')
      .update(updates)
      .eq('id', id);

    if (!error && get().currentPlan) {
      await get().fetchPlanById(get().currentPlan!.id);
    }

    return { error };
  },

  deleteExercise: async (id: string) => {
    const { error } = await supabase
      .from('exercises')
      .delete()
      .eq('id', id);

    if (!error && get().currentPlan) {
      await get().fetchPlanById(get().currentPlan!.id);
    }

    return { error };
  },

  addSet: async (exerciseId: string, setData: Partial<Set>) => {
    // Get the current max set_number
    const { data: sets } = await supabase
      .from('sets')
      .select('set_number')
      .eq('exercise_id', exerciseId)
      .order('set_number', { ascending: false })
      .limit(1);

    const maxSetNumber = sets && sets.length > 0 ? sets[0].set_number : 0;

    const { data, error } = await supabase
      .from('sets')
      .insert({
        ...setData,
        exercise_id: exerciseId,
        set_number: setData.set_number ?? maxSetNumber + 1,
      })
      .select()
      .single();

    if (!error && get().currentPlan) {
      await get().fetchPlanById(get().currentPlan!.id);
    }

    return { data, error };
  },

  updateSet: async (id: string, updates: Partial<Set>) => {
    const { error } = await supabase
      .from('sets')
      .update(updates)
      .eq('id', id);

    if (!error && get().currentPlan) {
      await get().fetchPlanById(get().currentPlan!.id);
    }

    return { error };
  },

  deleteSet: async (id: string) => {
    const { error } = await supabase
      .from('sets')
      .delete()
      .eq('id', id);

    if (!error && get().currentPlan) {
      await get().fetchPlanById(get().currentPlan!.id);
    }

    return { error };
  },
}));
