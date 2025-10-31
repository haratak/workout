export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      plans: {
        Row: {
          id: string
          user_id: string
          name: string
          description: string | null
          default_set_interval: number
          default_exercise_interval: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          description?: string | null
          default_set_interval?: number
          default_exercise_interval?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          description?: string | null
          default_set_interval?: number
          default_exercise_interval?: number
          created_at?: string
          updated_at?: string
        }
      }
      exercises: {
        Row: {
          id: string
          plan_id: string
          name: string
          type: 'rep' | 'time'
          set_interval: number | null
          order_index: number
          created_at: string
        }
        Insert: {
          id?: string
          plan_id: string
          name: string
          type: 'rep' | 'time'
          set_interval?: number | null
          order_index: number
          created_at?: string
        }
        Update: {
          id?: string
          plan_id?: string
          name?: string
          type?: 'rep' | 'time'
          set_interval?: number | null
          order_index?: number
          created_at?: string
        }
      }
      sets: {
        Row: {
          id: string
          exercise_id: string
          set_number: number
          target_reps: number | null
          target_seconds: number | null
          created_at: string
        }
        Insert: {
          id?: string
          exercise_id: string
          set_number: number
          target_reps?: number | null
          target_seconds?: number | null
          created_at?: string
        }
        Update: {
          id?: string
          exercise_id?: string
          set_number?: number
          target_reps?: number | null
          target_seconds?: number | null
          created_at?: string
        }
      }
      scheduled_workouts: {
        Row: {
          id: string
          plan_id: string
          user_id: string
          scheduled_at: string
          created_at: string
        }
        Insert: {
          id?: string
          plan_id: string
          user_id: string
          scheduled_at: string
          created_at?: string
        }
        Update: {
          id?: string
          plan_id?: string
          user_id?: string
          scheduled_at?: string
          created_at?: string
        }
      }
      workout_sessions: {
        Row: {
          id: string
          user_id: string
          plan_id: string | null
          scheduled_workout_id: string | null
          plan_snapshot: Json | null
          started_at: string
          finished_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          plan_id?: string | null
          scheduled_workout_id?: string | null
          plan_snapshot?: Json | null
          started_at?: string
          finished_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          plan_id?: string | null
          scheduled_workout_id?: string | null
          plan_snapshot?: Json | null
          started_at?: string
          finished_at?: string | null
          created_at?: string
        }
      }
      performed_sets: {
        Row: {
          id: string
          workout_session_id: string
          exercise_id: string | null
          exercise_name: string
          set_number: number
          actual_reps: number | null
          actual_seconds: number | null
          completed_at: string
          created_at: string
        }
        Insert: {
          id?: string
          workout_session_id: string
          exercise_id?: string | null
          exercise_name: string
          set_number: number
          actual_reps?: number | null
          actual_seconds?: number | null
          completed_at?: string
          created_at?: string
        }
        Update: {
          id?: string
          workout_session_id?: string
          exercise_id?: string | null
          exercise_name?: string
          set_number?: number
          actual_reps?: number | null
          actual_seconds?: number | null
          completed_at?: string
          created_at?: string
        }
      }
    }
  }
}

// Helper types
export type Plan = Database['public']['Tables']['plans']['Row']
export type Exercise = Database['public']['Tables']['exercises']['Row']
export type Set = Database['public']['Tables']['sets']['Row']
export type ScheduledWorkout = Database['public']['Tables']['scheduled_workouts']['Row']
export type WorkoutSession = Database['public']['Tables']['workout_sessions']['Row']
export type PerformedSet = Database['public']['Tables']['performed_sets']['Row']

// Extended types with relations
export interface ExerciseWithSets extends Exercise {
  sets: Set[]
}

export interface PlanWithExercises extends Plan {
  exercises: ExerciseWithSets[]
}

export interface WorkoutSessionWithSets extends WorkoutSession {
  performed_sets: PerformedSet[]
}
