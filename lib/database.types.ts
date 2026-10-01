export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      audit_events: {
        Row: {
          action: string
          actor_id: string
          business_id: string
          customer_id: string
          id: string
          occurred_at: string
          store_id: string
        }
        Insert: {
          action: string
          actor_id: string
          business_id: string
          customer_id: string
          id?: string
          occurred_at?: string
          store_id: string
        }
        Update: {
          action?: string
          actor_id?: string
          business_id?: string
          customer_id?: string
          id?: string
          occurred_at?: string
          store_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "audit_events_business_id_customer_id_fkey"
            columns: ["business_id", "customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["business_id", "id"]
          },
          {
            foreignKeyName: "audit_events_business_id_store_id_fkey"
            columns: ["business_id", "store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["business_id", "id"]
          },
        ]
      }
      business_memberships: {
        Row: {
          active: boolean
          business_id: string
          created_at: string
          display_name: string
          role: string
          user_id: string
        }
        Insert: {
          active?: boolean
          business_id: string
          created_at?: string
          display_name?: string
          role: string
          user_id: string
        }
        Update: {
          active?: boolean
          business_id?: string
          created_at?: string
          display_name?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_memberships_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      business_onboarding: {
        Row: {
          business_id: string
          business_name: string
          created_at: string
          owner_name: string
          store_id: string
          store_name: string
          user_id: string
        }
        // Trigger generates identity/foreign keys; column grants permit only these names.
        Insert: {
          business_name: string
          owner_name: string
          store_name: string
        }
        Update: {
          business_id?: string
          business_name?: string
          created_at?: string
          owner_name?: string
          store_id?: string
          store_name?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_onboarding_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: true
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_onboarding_business_id_store_id_fkey"
            columns: ["business_id", "store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["business_id", "id"]
          },
        ]
      }
      businesses: {
        Row: {
          access_until: string | null
          archived_at: string | null
          created_at: string
          id: string
          name: string
        }
        Insert: {
          access_until?: string | null
          archived_at?: string | null
          created_at?: string
          id?: string
          name: string
        }
        Update: {
          access_until?: string | null
          archived_at?: string | null
          created_at?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      customer_events: {
        Row: {
          action: string
          actor_id: string
          business_id: string
          customer_id: string
          details: Json
          id: string
          occurred_at: string
          store_id: string
        }
        Insert: {
          action: string
          actor_id: string
          business_id: string
          customer_id: string
          details?: Json
          id?: string
          occurred_at?: string
          store_id: string
        }
        Update: {
          action?: string
          actor_id?: string
          business_id?: string
          customer_id?: string
          details?: Json
          id?: string
          occurred_at?: string
          store_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "customer_events_business_id_customer_id_fkey"
            columns: ["business_id", "customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["business_id", "id"]
          },
          {
            foreignKeyName: "customer_events_business_id_store_id_fkey"
            columns: ["business_id", "store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["business_id", "id"]
          },
        ]
      }
      customers: {
        Row: {
          archived_at: string | null
          business_id: string
          created_at: string
          created_by: string
          id: string
          line_count: number
          name: string
          primary_phone: string
          revision: number
          store_id: string
        }
        Insert: {
          archived_at?: string | null
          business_id: string
          created_at?: string
          created_by?: string
          id?: string
          line_count: number
          name: string
          primary_phone: string
          revision?: number
          store_id: string
        }
        Update: {
          archived_at?: string | null
          business_id?: string
          created_at?: string
          created_by?: string
          id?: string
          line_count?: number
          name?: string
          primary_phone?: string
          revision?: number
          store_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "customers_business_id_store_id_fkey"
            columns: ["business_id", "store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["business_id", "id"]
          },
        ]
      }
      development_access_grants: {
        Row: {
          business_id: string
          expires_at: string
          granted_at: string
          id: string
          reason: string
          store_id: string
        }
        Insert: {
          business_id: string
          expires_at: string
          granted_at?: string
          id?: string
          reason: string
          store_id: string
        }
        Update: {
          business_id?: string
          expires_at?: string
          granted_at?: string
          id?: string
          reason?: string
          store_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "development_access_grants_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "development_access_grants_business_id_store_id_fkey"
            columns: ["business_id", "store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["business_id", "id"]
          },
        ]
      }
      reward_cycles: {
        Row: {
          business_id: string
          completed_at: string | null
          customer_id: string
          cycle_length: number
          handed_over: number
          id: string
          qualifying_line_on: string
          started_at: string
          store_id: string
        }
        Insert: {
          business_id: string
          completed_at?: string | null
          customer_id: string
          cycle_length: number
          handed_over?: number
          id?: string
          qualifying_line_on: string
          started_at?: string
          store_id: string
        }
        Update: {
          business_id?: string
          completed_at?: string | null
          customer_id?: string
          cycle_length?: number
          handed_over?: number
          id?: string
          qualifying_line_on?: string
          started_at?: string
          store_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reward_cycles_business_id_customer_id_fkey"
            columns: ["business_id", "customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["business_id", "id"]
          },
          {
            foreignKeyName: "reward_cycles_business_id_store_id_fkey"
            columns: ["business_id", "store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["business_id", "id"]
          },
        ]
      }
      reward_gifts: {
        Row: {
          available: boolean
          business_id: string
          created_at: string
          id: string
          name: string
          store_id: string
        }
        Insert: {
          available?: boolean
          business_id: string
          created_at?: string
          id?: string
          name: string
          store_id: string
        }
        Update: {
          available?: boolean
          business_id?: string
          created_at?: string
          id?: string
          name?: string
          store_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reward_gifts_business_id_store_id_fkey"
            columns: ["business_id", "store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["business_id", "id"]
          },
        ]
      }
      reward_payments: {
        Row: {
          backup_gift_id: string | null
          backup_gift_name: string | null
          business_id: string
          claimed_at: string | null
          claimed_by: string | null
          claimed_gift_name: string | null
          confirmed_at: string
          confirmed_by: string
          customer_id: string
          cycle_id: string
          id: string
          period_end: string
          period_start: string
          primary_gift_id: string
          primary_gift_name: string
          reversal_reason: string | null
          reversal_requested_at: string | null
          store_id: string
        }
        Insert: {
          backup_gift_id?: string | null
          backup_gift_name?: string | null
          business_id: string
          claimed_at?: string | null
          claimed_by?: string | null
          claimed_gift_name?: string | null
          confirmed_at?: string
          confirmed_by: string
          customer_id: string
          cycle_id: string
          id?: string
          period_end: string
          period_start: string
          primary_gift_id: string
          primary_gift_name: string
          reversal_reason?: string | null
          reversal_requested_at?: string | null
          store_id: string
        }
        Update: {
          backup_gift_id?: string | null
          backup_gift_name?: string | null
          business_id?: string
          claimed_at?: string | null
          claimed_by?: string | null
          claimed_gift_name?: string | null
          confirmed_at?: string
          confirmed_by?: string
          customer_id?: string
          cycle_id?: string
          id?: string
          period_end?: string
          period_start?: string
          primary_gift_id?: string
          primary_gift_name?: string
          reversal_reason?: string | null
          reversal_requested_at?: string | null
          store_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reward_payments_business_id_customer_id_cycle_id_fkey"
            columns: ["business_id", "customer_id", "cycle_id"]
            isOneToOne: false
            referencedRelation: "reward_cycles"
            referencedColumns: ["business_id", "customer_id", "id"]
          },
          {
            foreignKeyName: "reward_payments_business_id_store_id_backup_gift_id_fkey"
            columns: ["business_id", "store_id", "backup_gift_id"]
            isOneToOne: false
            referencedRelation: "reward_gifts"
            referencedColumns: ["business_id", "store_id", "id"]
          },
          {
            foreignKeyName: "reward_payments_business_id_store_id_fkey"
            columns: ["business_id", "store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["business_id", "id"]
          },
          {
            foreignKeyName: "reward_payments_business_id_store_id_primary_gift_id_fkey"
            columns: ["business_id", "store_id", "primary_gift_id"]
            isOneToOne: false
            referencedRelation: "reward_gifts"
            referencedColumns: ["business_id", "store_id", "id"]
          },
        ]
      }
      reward_programs: {
        Row: {
          backup_gift_id: string | null
          business_id: string
          cycle_length: number
          primary_gift_id: string
          store_id: string
          updated_at: string
        }
        Insert: {
          backup_gift_id?: string | null
          business_id: string
          cycle_length: number
          primary_gift_id: string
          store_id: string
          updated_at?: string
        }
        Update: {
          backup_gift_id?: string | null
          business_id?: string
          cycle_length?: number
          primary_gift_id?: string
          store_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "reward_programs_business_id_store_id_backup_gift_id_fkey"
            columns: ["business_id", "store_id", "backup_gift_id"]
            isOneToOne: false
            referencedRelation: "reward_gifts"
            referencedColumns: ["business_id", "store_id", "id"]
          },
          {
            foreignKeyName: "reward_programs_business_id_store_id_fkey"
            columns: ["business_id", "store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["business_id", "id"]
          },
          {
            foreignKeyName: "reward_programs_business_id_store_id_primary_gift_id_fkey"
            columns: ["business_id", "store_id", "primary_gift_id"]
            isOneToOne: false
            referencedRelation: "reward_gifts"
            referencedColumns: ["business_id", "store_id", "id"]
          },
        ]
      }
      staff_store_access: {
        Row: {
          business_id: string
          store_id: string
          user_id: string
        }
        Insert: {
          business_id: string
          store_id: string
          user_id: string
        }
        Update: {
          business_id?: string
          store_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_store_access_business_id_store_id_fkey"
            columns: ["business_id", "store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["business_id", "id"]
          },
          {
            foreignKeyName: "staff_store_access_business_id_user_id_fkey"
            columns: ["business_id", "user_id"]
            isOneToOne: false
            referencedRelation: "business_memberships"
            referencedColumns: ["business_id", "user_id"]
          },
        ]
      }
      stores: {
        Row: {
          access_until: string | null
          archived_at: string | null
          business_id: string
          created_at: string
          id: string
          name: string
        }
        Insert: {
          access_until?: string | null
          archived_at?: string | null
          business_id: string
          created_at?: string
          id?: string
          name: string
        }
        Update: {
          access_until?: string | null
          archived_at?: string | null
          business_id?: string
          created_at?: string
          id?: string
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "stores_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      team_invitations: {
        Row: {
          accepted_at: string | null
          accepted_by: string | null
          business_id: string
          business_name: string
          created_at: string
          display_name: string
          email: string
          expires_at: string
          id: string
          invited_by: string
          revoked_at: string | null
          role: string
          store_id: string
          store_name: string
        }
        Insert: {
          accepted_at?: string | null
          accepted_by?: string | null
          business_id: string
          business_name: string
          created_at?: string
          display_name: string
          email: string
          expires_at?: string
          id?: string
          invited_by: string
          revoked_at?: string | null
          role: string
          store_id: string
          store_name: string
        }
        Update: {
          accepted_at?: string | null
          accepted_by?: string | null
          business_id?: string
          business_name?: string
          created_at?: string
          display_name?: string
          email?: string
          expires_at?: string
          id?: string
          invited_by?: string
          revoked_at?: string | null
          role?: string
          store_id?: string
          store_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_invitations_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "team_invitations_business_id_store_id_fkey"
            columns: ["business_id", "store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["business_id", "id"]
          },
        ]
      }
      workspace_events: {
        Row: {
          action: string
          actor_id: string
          business_id: string
          details: Json
          id: string
          occurred_at: string
          target_id: string
        }
        Insert: {
          action: string
          actor_id: string
          business_id: string
          details?: Json
          id?: string
          occurred_at?: string
          target_id: string
        }
        Update: {
          action?: string
          actor_id?: string
          business_id?: string
          details?: Json
          id?: string
          occurred_at?: string
          target_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_events_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      accept_team_invitation: {
        Args: { invitation_id: string }
        Returns: string
      }
      customer_command: {
        Args: { operation: string; payload: Json; target_customer: string }
        Returns: string
      }
      manage_workspace: {
        Args: { operation: string; payload: Json; target_business: string }
        Returns: string
      }
      prepare_store: {
        Args: {
          store_name: string
          target_business: string
          target_store?: string
        }
        Returns: string
      }
      program_command: {
        Args: { operation: string; payload: Json; target_store: string }
        Returns: string
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
