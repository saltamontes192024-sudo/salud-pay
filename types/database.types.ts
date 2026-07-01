// Generado con: supabase gen types typescript --project-id <id> > types/database.types.ts
// Este archivo se actualiza cada vez que cambia el schema en Supabase

export type Database = {
  public: {
    Tables: {
      clinics: {
        Row: {
          id: string
          name: string
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          created_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          id: string
          clinic_id: string | null
          role: 'admin' | 'staff' | 'patient'
          full_name: string | null
          created_at: string
        }
        Insert: {
          id: string
          clinic_id?: string | null
          role?: 'admin' | 'staff' | 'patient'
          full_name?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          clinic_id?: string | null
          role?: 'admin' | 'staff' | 'patient'
          full_name?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'profiles_clinic_id_fkey'
            columns: ['clinic_id']
            isOneToOne: false
            referencedRelation: 'clinics'
            referencedColumns: ['id']
          },
        ]
      }
      patients: {
        Row: {
          id: string
          clinic_id: string
          profile_id: string | null
          full_name: string
          email: string | null
          phone: string | null
          created_at: string
        }
        Insert: {
          id?: string
          clinic_id: string
          profile_id?: string | null
          full_name: string
          email?: string | null
          phone?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          clinic_id?: string
          profile_id?: string | null
          full_name?: string
          email?: string | null
          phone?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'patients_clinic_id_fkey'
            columns: ['clinic_id']
            isOneToOne: false
            referencedRelation: 'clinics'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'patients_profile_id_fkey'
            columns: ['profile_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
      appointments: {
        Row: {
          id: string
          clinic_id: string
          patient_id: string
          service_name: string
          scheduled_at: string
          status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
          created_at: string
        }
        Insert: {
          id?: string
          clinic_id: string
          patient_id: string
          service_name: string
          scheduled_at: string
          status?: 'pending' | 'confirmed' | 'completed' | 'cancelled'
          created_at?: string
        }
        Update: {
          id?: string
          clinic_id?: string
          patient_id?: string
          service_name?: string
          scheduled_at?: string
          status?: 'pending' | 'confirmed' | 'completed' | 'cancelled'
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'appointments_clinic_id_fkey'
            columns: ['clinic_id']
            isOneToOne: false
            referencedRelation: 'clinics'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'appointments_patient_id_fkey'
            columns: ['patient_id']
            isOneToOne: false
            referencedRelation: 'patients'
            referencedColumns: ['id']
          },
        ]
      }
      invoices: {
        Row: {
          id: string
          clinic_id: string
          patient_id: string
          appointment_id: string | null
          amount_cents: number
          currency: string
          status: 'draft' | 'pending' | 'paid' | 'failed' | 'refunded'
          stripe_payment_intent_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          clinic_id: string
          patient_id: string
          appointment_id?: string | null
          amount_cents: number
          currency?: string
          status?: 'draft' | 'pending' | 'paid' | 'failed' | 'refunded'
          stripe_payment_intent_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          clinic_id?: string
          patient_id?: string
          appointment_id?: string | null
          amount_cents?: number
          currency?: string
          status?: 'draft' | 'pending' | 'paid' | 'failed' | 'refunded'
          stripe_payment_intent_id?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'invoices_clinic_id_fkey'
            columns: ['clinic_id']
            isOneToOne: false
            referencedRelation: 'clinics'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'invoices_patient_id_fkey'
            columns: ['patient_id']
            isOneToOne: false
            referencedRelation: 'patients'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'invoices_appointment_id_fkey'
            columns: ['appointment_id']
            isOneToOne: false
            referencedRelation: 'appointments'
            referencedColumns: ['id']
          },
        ]
      }
      subscriptions: {
        Row: {
          id: string
          clinic_id: string
          patient_id: string
          plan_name: string
          stripe_subscription_id: string | null
          status: 'active' | 'past_due' | 'cancelled' | 'incomplete'
          current_period_end: string | null
          created_at: string
        }
        Insert: {
          id?: string
          clinic_id: string
          patient_id: string
          plan_name: string
          stripe_subscription_id?: string | null
          status?: 'active' | 'past_due' | 'cancelled' | 'incomplete'
          current_period_end?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          clinic_id?: string
          patient_id?: string
          plan_name?: string
          stripe_subscription_id?: string | null
          status?: 'active' | 'past_due' | 'cancelled' | 'incomplete'
          current_period_end?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'subscriptions_clinic_id_fkey'
            columns: ['clinic_id']
            isOneToOne: false
            referencedRelation: 'clinics'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'subscriptions_patient_id_fkey'
            columns: ['patient_id']
            isOneToOne: false
            referencedRelation: 'patients'
            referencedColumns: ['id']
          },
        ]
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
  }
}
