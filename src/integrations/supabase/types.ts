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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      activities: {
        Row: {
          activity_type: string
          amount: number | null
          created_at: string
          description: string
          id: string
          metadata: Json | null
          method: string | null
          status: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          activity_type: string
          amount?: number | null
          created_at?: string
          description: string
          id?: string
          metadata?: Json | null
          method?: string | null
          status?: string | null
          user_id: string
        }
        Update: {
          activity_type?: string
          amount?: number | null
          created_at?: string
          description?: string
          id?: string
          metadata?: Json | null
          method?: string | null
          status?: string | null
          user_id?: string
        }
        Relationships: []
      }
      ai_bots: {
        Row: {
          auto_reinvest_enabled: boolean | null
          created_at: string
          daily_return_rate: number
          description: string | null
          duration_days: number | null
          early_withdrawal_allowed: boolean | null
          early_withdrawal_penalty: number | null
          id: string
          is_active: boolean | null
          max_investment: number | null
          minimum_investment: number
          minimum_lockup_days: number
          name: string
          risk_level: string | null
          roi_period: string | null
          status: string | null
          strategy: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auto_reinvest_enabled?: boolean | null
          created_at?: string
          daily_return_rate: number
          description?: string | null
          duration_days?: number | null
          early_withdrawal_allowed?: boolean | null
          early_withdrawal_penalty?: number | null
          id?: string
          is_active?: boolean | null
          max_investment?: number | null
          minimum_investment?: number
          minimum_lockup_days?: number
          name: string
          risk_level?: string | null
          roi_period?: string | null
          status?: string | null
          strategy?: string | null
          updated_at?: string
        }
        Update: {
          auto_reinvest_enabled?: boolean | null
          created_at?: string
          daily_return_rate?: number
          description?: string | null
          duration_days?: number | null
          early_withdrawal_allowed?: boolean | null
          early_withdrawal_penalty?: number | null
          id?: string
          is_active?: boolean | null
          max_investment?: number | null
          minimum_investment?: number
          minimum_lockup_days?: number
          name?: string
          risk_level?: string | null
          roi_period?: string | null
          status?: string | null
          strategy?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      bot_investments: {
        Row: {
          accumulated_returns: number | null
          auto_reinvest: boolean
          bot_id: string
          completed_at: string | null
          created_at: string
          daily_return_rate: number
          end_date: string
          id: string
          initial_amount: number
          locked_amount: number
          reinvestment_source_id: string | null
          start_date: string
          status: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          accumulated_returns?: number | null
          auto_reinvest?: boolean
          bot_id: string
          completed_at?: string | null
          created_at?: string
          daily_return_rate: number
          end_date: string
          id?: string
          initial_amount: number
          locked_amount: number
          reinvestment_source_id?: string | null
          start_date?: string
          status?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          accumulated_returns?: number | null
          auto_reinvest?: boolean
          bot_id?: string
          completed_at?: string | null
          created_at?: string
          daily_return_rate?: number
          end_date?: string
          id?: string
          initial_amount?: number
          locked_amount?: number
          reinvestment_source_id?: string | null
          start_date?: string
          status?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bot_investments_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "ai_bots"
            referencedColumns: ["id"]
          },
        ]
      }
      bot_returns: {
        Row: {
          allocation_id: string | null
          bot_id: string
          created_at: string
          cumulative_return: number
          daily_return: number
          date: string
          id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          allocation_id?: string | null
          bot_id: string
          created_at?: string
          cumulative_return?: number
          daily_return?: number
          date?: string
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          allocation_id?: string | null
          bot_id?: string
          created_at?: string
          cumulative_return?: number
          daily_return?: number
          date?: string
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bot_returns_allocation_id_fkey"
            columns: ["allocation_id"]
            isOneToOne: false
            referencedRelation: "bot_investments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bot_returns_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "ai_bots"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_messages: {
        Row: {
          content: string
          created_at: string
          guest_id: string | null
          id: string
          is_read: boolean
          sender_id: string | null
          sender_role: string
          session_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          guest_id?: string | null
          id?: string
          is_read?: boolean
          sender_id?: string | null
          sender_role: string
          session_id: string
        }
        Update: {
          content?: string
          created_at?: string
          guest_id?: string | null
          id?: string
          is_read?: boolean
          sender_id?: string | null
          sender_role?: string
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "chat_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_sessions: {
        Row: {
          closed_at: string | null
          created_at: string
          guest_email: string | null
          guest_id: string | null
          guest_name: string | null
          id: string
          status: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          closed_at?: string | null
          created_at?: string
          guest_email?: string | null
          guest_id?: string | null
          guest_name?: string | null
          id?: string
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          closed_at?: string | null
          created_at?: string
          guest_email?: string | null
          guest_id?: string | null
          guest_name?: string | null
          id?: string
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      deposit_requests: {
        Row: {
          admin_notes: string | null
          amount: number
          created_at: string | null
          id: string
          method: string
          screenshot_url: string | null
          status: string
          transaction_reference: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          amount: number
          created_at?: string | null
          id?: string
          method: string
          screenshot_url?: string | null
          status?: string
          transaction_reference?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          admin_notes?: string | null
          amount?: number
          created_at?: string | null
          id?: string
          method?: string
          screenshot_url?: string | null
          status?: string
          transaction_reference?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      investment_plan_logs: {
        Row: {
          action: string
          changed_by: string
          created_at: string
          field_changed: string | null
          id: string
          metadata: Json | null
          new_value: string | null
          old_value: string | null
          plan_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          changed_by: string
          created_at?: string
          field_changed?: string | null
          id?: string
          metadata?: Json | null
          new_value?: string | null
          old_value?: string | null
          plan_id: string
        }
        Update: {
          action?: string
          changed_by?: string
          created_at?: string
          field_changed?: string | null
          id?: string
          metadata?: Json | null
          new_value?: string | null
          old_value?: string | null
          plan_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "investment_plan_logs_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "ai_bots"
            referencedColumns: ["id"]
          },
        ]
      }
      kitepay_customer_links: {
        Row: {
          kitepay_customer_id: string
          linked_at: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          kitepay_customer_id: string
          linked_at?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          kitepay_customer_id?: string
          linked_at?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      kitepay_rate_limits: {
        Row: {
          bucket_key: string
          hit_count: number
          window_start: string
        }
        ComputedFields: never
        Insert: {
          bucket_key: string
          hit_count?: number
          window_start: string
        }
        Update: {
          bucket_key?: string
          hit_count?: number
          window_start?: string
        }
        Relationships: []
      }
      kitepay_request_nonces: {
        Row: {
          created_at: string
          expires_at: string
          nonce: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          nonce: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          nonce?: string
        }
        Relationships: []
      }
      kitepay_transfer_events: {
        Row: {
          actor: string
          created_at: string
          details: NonNullable<Json>
          event_type: string
          from_status: string | null
          id: string
          provider_event_id: string | null
          to_status: string | null
          transfer_id: string
        }
        ComputedFields: never
        Insert: {
          actor: string
          created_at?: string
          details?: NonNullable<Json>
          event_type: string
          from_status?: string | null
          id?: string
          provider_event_id?: string | null
          to_status?: string | null
          transfer_id: string
        }
        Update: {
          actor?: string
          created_at?: string
          details?: NonNullable<Json>
          event_type?: string
          from_status?: string | null
          id?: string
          provider_event_id?: string | null
          to_status?: string | null
          transfer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "kitepay_transfer_events_transfer_id_fkey"
            columns: ["transfer_id"]
            isOneToOne: false
            referencedRelation: "kitepay_transfers"
            referencedColumns: ["id"]
          },
        ]
      }
      kitepay_transfers: {
        Row: {
          amount: number
          completed_at: string | null
          created_at: string
          currency: string
          deposit_request_id: string | null
          destination_wallet: string | null
          direction: string
          external_reference: string | null
          failure_reason: string | null
          id: string
          idempotency_key: string
          kitepay_customer_id: string
          last_webhook_at: string | null
          last_webhook_error: string | null
          reference: string
          reversed_at: string | null
          status: string
          updated_at: string
          user_id: string
          webhook_attempts: number
          webhook_delivery_status: string
          withdrawal_request_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          completed_at?: string | null
          created_at?: string
          currency?: string
          deposit_request_id?: string | null
          destination_wallet?: string | null
          direction: string
          external_reference?: string | null
          failure_reason?: string | null
          id?: string
          idempotency_key: string
          kitepay_customer_id: string
          last_webhook_at?: string | null
          last_webhook_error?: string | null
          reference: string
          reversed_at?: string | null
          status: string
          updated_at?: string
          user_id: string
          webhook_attempts?: number
          webhook_delivery_status?: string
          withdrawal_request_id?: string | null
        }
        Update: {
          amount?: number
          completed_at?: string | null
          created_at?: string
          currency?: string
          deposit_request_id?: string | null
          destination_wallet?: string | null
          direction?: string
          external_reference?: string | null
          failure_reason?: string | null
          id?: string
          idempotency_key?: string
          kitepay_customer_id?: string
          last_webhook_at?: string | null
          last_webhook_error?: string | null
          reference?: string
          reversed_at?: string | null
          status?: string
          updated_at?: string
          user_id?: string
          webhook_attempts?: number
          webhook_delivery_status?: string
          withdrawal_request_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "kitepay_transfers_deposit_request_id_fkey"
            columns: ["deposit_request_id"]
            isOneToOne: false
            referencedRelation: "deposit_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kitepay_transfers_withdrawal_request_id_fkey"
            columns: ["withdrawal_request_id"]
            isOneToOne: false
            referencedRelation: "withdrawal_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          is_read: boolean
          message: string
          metadata: Json | null
          title: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_read?: boolean
          message: string
          metadata?: Json | null
          title: string
          type?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_read?: boolean
          message?: string
          metadata?: Json | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      payment_methods: {
        Row: {
          category: string
          code: string
          created_at: string
          deposit_address: string | null
          deposit_instructions: string | null
          fee_percent: number
          icon: string | null
          id: string
          is_active: boolean
          max_deposit: number
          max_withdrawal: number
          min_deposit: number
          min_withdrawal: number
          name: string
          network: string | null
          processing_time: string
          sort_order: number
          supports_deposit: boolean
          supports_withdrawal: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          code: string
          created_at?: string
          deposit_address?: string | null
          deposit_instructions?: string | null
          fee_percent?: number
          icon?: string | null
          id?: string
          is_active?: boolean
          max_deposit?: number
          max_withdrawal?: number
          min_deposit?: number
          min_withdrawal?: number
          name: string
          network?: string | null
          processing_time?: string
          sort_order?: number
          supports_deposit?: boolean
          supports_withdrawal?: boolean
          updated_at?: string
        }
        Update: {
          category?: string
          code?: string
          created_at?: string
          deposit_address?: string | null
          deposit_instructions?: string | null
          fee_percent?: number
          icon?: string | null
          id?: string
          is_active?: boolean
          max_deposit?: number
          max_withdrawal?: number
          min_deposit?: number
          min_withdrawal?: number
          name?: string
          network?: string | null
          processing_time?: string
          sort_order?: number
          supports_deposit?: boolean
          supports_withdrawal?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      profile_change_requests: {
        Row: {
          admin_notes: string | null
          created_at: string
          id: string
          requested_changes: NonNullable<Json>
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          created_at?: string
          id?: string
          requested_changes: NonNullable<Json>
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_notes?: string | null
          created_at?: string
          id?: string
          requested_changes?: NonNullable<Json>
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar: string | null
          country: string | null
          created_at: string
          date_of_birth: string | null
          email: string | null
          first_name: string | null
          id: string
          id_back_url: string | null
          id_front_url: string | null
          id_number: string | null
          kyc_rejection_reason: string | null
          kyc_status: string | null
          kyc_submitted_at: string | null
          other_names: string | null
          phone: string | null
          proof_of_identity_url: string | null
          proof_of_residence_url: string | null
          selfie_url: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avatar?: string | null
          country?: string | null
          created_at?: string
          date_of_birth?: string | null
          email?: string | null
          first_name?: string | null
          id?: string
          id_back_url?: string | null
          id_front_url?: string | null
          id_number?: string | null
          kyc_rejection_reason?: string | null
          kyc_status?: string | null
          kyc_submitted_at?: string | null
          other_names?: string | null
          phone?: string | null
          proof_of_identity_url?: string | null
          proof_of_residence_url?: string | null
          selfie_url?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar?: string | null
          country?: string | null
          created_at?: string
          date_of_birth?: string | null
          email?: string | null
          first_name?: string | null
          id?: string
          id_back_url?: string | null
          id_front_url?: string | null
          id_number?: string | null
          kyc_rejection_reason?: string | null
          kyc_status?: string | null
          kyc_submitted_at?: string | null
          other_names?: string | null
          phone?: string | null
          proof_of_identity_url?: string | null
          proof_of_residence_url?: string | null
          selfie_url?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      referral_rewards: {
        Row: {
          created_at: string | null
          deposit_amount: number
          id: string
          referred_id: string
          referrer_id: string
          reversal_transfer_id: string | null
          reversed_at: string | null
          reward_amount: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          deposit_amount: number
          id?: string
          referred_id: string
          referrer_id: string
          reversal_transfer_id?: string | null
          reversed_at?: string | null
          reward_amount: number
        }
        Update: {
          created_at?: string | null
          deposit_amount?: number
          id?: string
          referred_id?: string
          referrer_id?: string
          reversal_transfer_id?: string | null
          reversed_at?: string | null
          reward_amount?: number
        }
        Relationships: [
          {
            foreignKeyName: "referral_rewards_reversal_transfer_id_fkey"
            columns: ["reversal_transfer_id"]
            isOneToOne: false
            referencedRelation: "kitepay_transfers"
            referencedColumns: ["id"]
          },
        ]
      }
      referrals: {
        Row: {
          created_at: string | null
          id: string
          referred_id: string
          referrer_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          referred_id: string
          referrer_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          referred_id?: string
          referrer_id?: string
        }
        Relationships: []
      }
      transactions: {
        Row: {
          allocation_id: string | null
          amount: number
          bot_id: string | null
          created_at: string | null
          id: string
          method: string | null
          notes: string | null
          processed_at: string | null
          status: string
          type: string
          updated_at: string | null
          user_id: string
          wallet_address: string | null
        }
        ComputedFields: never
        Insert: {
          allocation_id?: string | null
          amount: number
          bot_id?: string | null
          created_at?: string | null
          id?: string
          method?: string | null
          notes?: string | null
          processed_at?: string | null
          status?: string
          type: string
          updated_at?: string | null
          user_id: string
          wallet_address?: string | null
        }
        Update: {
          allocation_id?: string | null
          amount?: number
          bot_id?: string | null
          created_at?: string | null
          id?: string
          method?: string | null
          notes?: string | null
          processed_at?: string | null
          status?: string
          type?: string
          updated_at?: string | null
          user_id?: string
          wallet_address?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "transactions_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "ai_bots"
            referencedColumns: ["id"]
          },
        ]
      }
      typing_indicators: {
        Row: {
          guest_id: string | null
          id: string
          is_typing: boolean
          session_id: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          guest_id?: string | null
          id?: string
          is_typing?: boolean
          session_id: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          guest_id?: string | null
          id?: string
          is_typing?: boolean
          session_id?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "typing_indicators_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "chat_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_security: {
        Row: {
          created_at: string | null
          id: string
          is_2fa_enabled: boolean | null
          last_verified_at: string | null
          two_fa_method: string | null
          two_fa_secret: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          is_2fa_enabled?: boolean | null
          last_verified_at?: string | null
          two_fa_method?: string | null
          two_fa_secret?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          is_2fa_enabled?: boolean | null
          last_verified_at?: string | null
          two_fa_method?: string | null
          two_fa_secret?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      verification_codes: {
        Row: {
          code: string
          created_at: string | null
          email: string | null
          expires_at: string
          id: string
          purpose: string
          used: boolean | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string | null
          email?: string | null
          expires_at: string
          id?: string
          purpose: string
          used?: boolean | null
          user_id?: string | null
        }
        Update: {
          code?: string
          created_at?: string | null
          email?: string | null
          expires_at?: string
          id?: string
          purpose?: string
          used?: boolean | null
          user_id?: string | null
        }
        Relationships: []
      }
      wallets: {
        Row: {
          available_balance: number
          created_at: string
          id: string
          kitepay_reserved_balance: number
          locked_balance: number
          returns_balance: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          available_balance?: number
          created_at?: string
          id?: string
          kitepay_reserved_balance?: number
          locked_balance?: number
          returns_balance?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          available_balance?: number
          created_at?: string
          id?: string
          kitepay_reserved_balance?: number
          locked_balance?: number
          returns_balance?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      withdrawal_requests: {
        Row: {
          admin_notes: string | null
          amount: number
          created_at: string | null
          id: string
          method: string
          status: string
          updated_at: string | null
          user_id: string
          wallet_address: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          amount: number
          created_at?: string | null
          id?: string
          method: string
          status?: string
          updated_at?: string | null
          user_id: string
          wallet_address?: string | null
        }
        Update: {
          admin_notes?: string | null
          amount?: number
          created_at?: string | null
          id?: string
          method?: string
          status?: string
          updated_at?: string | null
          user_id?: string
          wallet_address?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_approve_deposit_request: {
        Args: { p_admin_notes?: string; p_request_id: string }
        Returns: Json
      }
      admin_approve_withdrawal_request: {
        Args: { p_admin_notes?: string; p_request_id: string }
        Returns: Json
      }
      create_bot_investment: {
        Args: {
          p_amount: number
          p_auto_reinvest: boolean
          p_bot_id: string
          p_lock_days: number
          p_reinvestment_source_id?: string
          p_user_id: string
        }
        Returns: Json
      }
      create_notification: {
        Args: {
          p_message: string
          p_metadata?: Json
          p_title: string
          p_type?: string
          p_user_id: string
        }
        Returns: undefined
      }
      credit_expired_investment: {
        Args: {
          p_locked_amount: number
          p_returns_amount: number
          p_user_id: string
        }
        Returns: undefined
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      increment_returns_balance: {
        Args: { p_amount: number; p_user_id: string }
        Returns: undefined
      }
      kitepay_apply_transfer_event: {
        Args: {
          p_action: string
          p_amount: number
          p_currency: string
          p_external_reference?: string
          p_failure_reason?: string
          p_provider_event_id: string
          p_reference: string
          p_target_status?: string
        }
        Returns: Json
      }
      kitepay_check_rate_limit: {
        Args: {
          p_bucket_key: string
          p_max_requests: number
          p_window_seconds: number
        }
        Returns: boolean
      }
      kitepay_create_transfer: {
        Args: {
          p_amount: number
          p_currency: string
          p_direction: string
          p_idempotency_key: string
          p_user_id: string
        }
        Returns: Json
      }
      kitepay_link_customer: {
        Args: { p_kitepay_customer_id: string; p_user_id: string }
        Returns: Json
      }
      kitepay_record_webhook_delivery: {
        Args: { p_error?: string; p_reference: string; p_status: string }
        Returns: Json
      }
    }
    Enums: {
      app_role: "admin" | "user"
      plan_change_action:
        | "create"
        | "update"
        | "archive"
        | "activate"
        | "delete"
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
    Enums: {
      app_role: ["admin", "user"],
      plan_change_action: ["create", "update", "archive", "activate", "delete"],
    },
  },
} as const
