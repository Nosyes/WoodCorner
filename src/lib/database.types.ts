export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      dish_ingredients: {
        Row: {
          created_at: string
          dish_id: string
          id: string
          ingredient_id: string
          position: number
          quantity: number | null
          unit: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dish_id: string
          id?: string
          ingredient_id: string
          position?: number
          quantity?: number | null
          unit?: string | null
        }
        Update: {
          created_at?: string
          dish_id?: string
          id?: string
          ingredient_id?: string
          position?: number
          quantity?: number | null
          unit?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "dish_ingredients_dish_id_fkey"
            columns: ["dish_id"]
            isOneToOne: false
            referencedRelation: "dishes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dish_ingredients_ingredient_id_fkey"
            columns: ["ingredient_id"]
            isOneToOne: false
            referencedRelation: "ingredients"
            referencedColumns: ["id"]
          },
        ]
      }
      dishes: {
        Row: {
          category: Database["public"]["Enums"]["dish_category"]
          cooking_steps: string[]
          created_at: string
          created_by: string
          id: string
          name: string
          prep_steps: string[]
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: Database["public"]["Enums"]["dish_category"]
          cooking_steps?: string[]
          created_at?: string
          created_by: string
          id?: string
          name: string
          prep_steps?: string[]
          status?: string
          updated_at?: string
        }
        Update: {
          category?: Database["public"]["Enums"]["dish_category"]
          cooking_steps?: string[]
          created_at?: string
          created_by?: string
          id?: string
          name?: string
          prep_steps?: string[]
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "dishes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          actor_id: string
          created_at: string
          entity_id: string
          entity_type: string
          event: string
          id: string
          mail_error: string | null
          mail_status: string
          payload: NonNullable<Json>
          read_at: string | null
          recipient_id: string
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          created_at?: string
          entity_id: string
          entity_type: string
          event: string
          id?: string
          mail_error?: string | null
          mail_status?: string
          payload?: NonNullable<Json>
          read_at?: string | null
          recipient_id: string
        }
        Update: {
          actor_id?: string
          created_at?: string
          entity_id?: string
          entity_type?: string
          event?: string
          id?: string
          mail_error?: string | null
          mail_status?: string
          payload?: NonNullable<Json>
          read_at?: string | null
          recipient_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "events_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      gacha_cards: {
        Row: {
          bonus_of: number | null
          created_at: string
          dish_id: string | null
          id: string
          ingredient_id: string | null
          is_pity: boolean
          position: number
          roll_id: string
          tier: Database["public"]["Enums"]["gacha_tier"]
        }
        ComputedFields: never
        Insert: {
          bonus_of?: number | null
          created_at?: string
          dish_id?: string | null
          id?: string
          ingredient_id?: string | null
          is_pity?: boolean
          position: number
          roll_id: string
          tier: Database["public"]["Enums"]["gacha_tier"]
        }
        Update: {
          bonus_of?: number | null
          created_at?: string
          dish_id?: string | null
          id?: string
          ingredient_id?: string | null
          is_pity?: boolean
          position?: number
          roll_id?: string
          tier?: Database["public"]["Enums"]["gacha_tier"]
        }
        Relationships: [
          {
            foreignKeyName: "gacha_cards_dish_id_fkey"
            columns: ["dish_id"]
            isOneToOne: false
            referencedRelation: "dishes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gacha_cards_ingredient_id_fkey"
            columns: ["ingredient_id"]
            isOneToOne: false
            referencedRelation: "ingredients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gacha_cards_roll_id_fkey"
            columns: ["roll_id"]
            isOneToOne: false
            referencedRelation: "gacha_rolls"
            referencedColumns: ["id"]
          },
        ]
      }
      gacha_rates: {
        Row: {
          rate: number
          tier: Database["public"]["Enums"]["gacha_tier"]
        }
        ComputedFields: never
        Insert: {
          rate: number
          tier: Database["public"]["Enums"]["gacha_tier"]
        }
        Update: {
          rate?: number
          tier?: Database["public"]["Enums"]["gacha_tier"]
        }
        Relationships: []
      }
      gacha_rolls: {
        Row: {
          card_count: number
          cost: number
          created_at: string
          id: string
          request_id: string
          roll_date: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          card_count: number
          cost: number
          created_at?: string
          id?: string
          request_id: string
          roll_date: string
          user_id: string
        }
        Update: {
          card_count?: number
          cost?: number
          created_at?: string
          id?: string
          request_id?: string
          roll_date?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "gacha_rolls_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      gacha_settings: {
        Row: {
          cost_five: number
          cost_one: number
          daily_eyes: number
          double_chance: number
          id: boolean
          pity_threshold: number
          pity_unit: string
        }
        ComputedFields: never
        Insert: {
          cost_five?: number
          cost_one?: number
          daily_eyes?: number
          double_chance?: number
          id?: boolean
          pity_threshold?: number
          pity_unit?: string
        }
        Update: {
          cost_five?: number
          cost_one?: number
          daily_eyes?: number
          double_chance?: number
          id?: boolean
          pity_threshold?: number
          pity_unit?: string
        }
        Relationships: []
      }
      holidays: {
        Row: {
          created_at: string
          holiday_date: string
          id: string
          name: string
          source: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          holiday_date: string
          id?: string
          name: string
          source?: string
        }
        Update: {
          created_at?: string
          holiday_date?: string
          id?: string
          name?: string
          source?: string
        }
        Relationships: []
      }
      ingredients: {
        Row: {
          created_at: string
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      menu_items: {
        Row: {
          created_at: string
          dish_id: string
          id: string
          menu_id: string
          position: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dish_id: string
          id?: string
          menu_id: string
          position?: number
        }
        Update: {
          created_at?: string
          dish_id?: string
          id?: string
          menu_id?: string
          position?: number
        }
        Relationships: [
          {
            foreignKeyName: "menu_items_dish_id_fkey"
            columns: ["dish_id"]
            isOneToOne: false
            referencedRelation: "dishes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "menu_items_menu_id_fkey"
            columns: ["menu_id"]
            isOneToOne: false
            referencedRelation: "menus"
            referencedColumns: ["id"]
          },
        ]
      }
      menus: {
        Row: {
          created_at: string
          created_by: string
          id: string
          meal_date: string
          replaced_at: string | null
          slot: Database["public"]["Enums"]["meal_slot"]
          source: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          id?: string
          meal_date: string
          replaced_at?: string | null
          slot: Database["public"]["Enums"]["meal_slot"]
          source: string
          status?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          meal_date?: string
          replaced_at?: string | null
          slot?: Database["public"]["Enums"]["meal_slot"]
          source?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "menus_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string
          email: string
          gacha_pity: number
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name: string
          email: string
          gacha_pity?: number
          id: string
        }
        Update: {
          created_at?: string
          display_name?: string
          email?: string
          gacha_pity?: number
          id?: string
        }
        Relationships: []
      }
      proposals: {
        Row: {
          created_at: string
          created_by: string
          decided_at: string | null
          id: string
          payload: NonNullable<Json>
          reject_reason: string | null
          result_ids: string[]
          reviewer_id: string
          status: string
          type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          decided_at?: string | null
          id?: string
          payload: NonNullable<Json>
          reject_reason?: string | null
          result_ids?: string[]
          reviewer_id: string
          status?: string
          type: string
        }
        Update: {
          created_at?: string
          created_by?: string
          decided_at?: string | null
          id?: string
          payload?: NonNullable<Json>
          reject_reason?: string | null
          result_ids?: string[]
          reviewer_id?: string
          status?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "proposals_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "proposals_reviewer_id_fkey"
            columns: ["reviewer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      shopping_items: {
        Row: {
          id: string
          is_bought: boolean
          list_id: string
          name: string
          position: number
          quantity: number | null
          unit: string | null
        }
        ComputedFields: never
        Insert: {
          id?: string
          is_bought?: boolean
          list_id: string
          name: string
          position?: number
          quantity?: number | null
          unit?: string | null
        }
        Update: {
          id?: string
          is_bought?: boolean
          list_id?: string
          name?: string
          position?: number
          quantity?: number | null
          unit?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "shopping_items_list_id_fkey"
            columns: ["list_id"]
            isOneToOne: false
            referencedRelation: "shopping_lists"
            referencedColumns: ["id"]
          },
        ]
      }
      shopping_lists: {
        Row: {
          created_at: string
          created_by: string
          date_from: string | null
          date_to: string | null
          id: string
          recipient_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          date_from?: string | null
          date_to?: string | null
          id?: string
          recipient_id: string
          status?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          date_from?: string | null
          date_to?: string | null
          id?: string
          recipient_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "shopping_lists_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shopping_lists_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      _add_event: {
        Args: {
          p_entity_id: string
          p_entity_type: string
          p_event: string
          p_mail: boolean
          p_payload: Json
          p_recipient: string
        }
        Returns: string
      }
      _clean: { Args: { p_text: string }; Returns: string }
      _draw_cards: {
        Args: { p_count: number; p_pity: number }
        Returns: Json
      }
      _draw_tier: {
        Args: { p_rand: number; p_rates: Json }
        Returns: Database["public"]["Enums"]["gacha_tier"]
      }
      _fail: { Args: { p_code: string; p_detail?: Json }; Returns: undefined }
      _gacha_cards: { Args: { p_roll_ids: string[] }; Returns: Json }
      _gacha_pool: { Args: Record<PropertyKey, never>; Returns: Json }
      _gacha_state: { Args: { p_user: string }; Returns: Json }
      _lock_proposal: {
        Args: { p_id: string }
        Returns: {
          created_at: string
          created_by: string
          decided_at: string | null
          id: string
          payload: NonNullable<Json>
          reject_reason: string | null
          result_ids: string[]
          reviewer_id: string
          status: string
          type: string
        }
        SetofOptions: {
          from: "*"
          to: "proposals"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      _lock_received_list: {
        Args: { p_list_id: string }
        Returns: {
          created_at: string
          created_by: string
          date_from: string | null
          date_to: string | null
          id: string
          recipient_id: string
          status: string
        }
        SetofOptions: {
          from: "*"
          to: "shopping_lists"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      _nearest_tier: {
        Args: {
          p_pool: Json
          p_tier: Database["public"]["Enums"]["gacha_tier"]
        }
        Returns: Database["public"]["Enums"]["gacha_tier"]
      }
      _parse_menus: {
        Args: { p_menus: Json }
        Returns: {
          dish_ids: string[]
          idx: number
          meal_date: string
          slot: Database["public"]["Enums"]["meal_slot"]
        }[]
      }
      _proposal_summary: {
        Args: { p_payload: Json; p_type: string }
        Returns: Json
      }
      _require_member: { Args: Record<PropertyKey, never>; Returns: undefined }
      _require_partner: { Args: Record<PropertyKey, never>; Returns: string }
      _save_dish_core: {
        Args: { p_actor: string; p_dish: Json }
        Returns: string
      }
      _save_menus_core: {
        Args: {
          p_actor: string
          p_menus: Json
          p_resolutions: Json
          p_source: string
        }
        Returns: Json
      }
      _simulate_gacha: { Args: { p_cards: number }; Returns: Json }
      _slots_conflict: {
        Args: {
          a: Database["public"]["Enums"]["meal_slot"]
          b: Database["public"]["Enums"]["meal_slot"]
        }
        Returns: boolean
      }
      _steps: { Args: { p_steps: Json }; Returns: string[] }
      _today: { Args: Record<PropertyKey, never>; Returns: string }
      _validate_dish: { Args: { p_dish: Json }; Returns: undefined }
      _vn_date: { Args: { p_at: string }; Returns: string }
      cancel_proposal: { Args: { p_id: string }; Returns: undefined }
      create_proposal: {
        Args: { p_payload: Json; p_type: string }
        Returns: Json
      }
      create_shopping_list: {
        Args: { p_from?: string; p_items: Json; p_to?: string }
        Returns: Json
      }
      delete_holiday: { Args: { p_id: string }; Returns: undefined }
      export_all: { Args: Record<PropertyKey, never>; Returns: Json }
      gacha_today: { Args: Record<PropertyKey, never>; Returns: Json }
      get_dashboard: { Args: { p_from: string; p_to: string }; Returns: Json }
      import_holidays: { Args: { p_rows: Json }; Returns: number }
      is_member: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_special_day: { Args: { d: string }; Returns: boolean }
      mark_events_read: { Args: { p_ids: string[] }; Returns: undefined }
      mark_list_seen: { Args: { p_list_id: string }; Returns: undefined }
      mark_proposal_seen: { Args: { p_id: string }; Returns: undefined }
      other_member: { Args: Record<PropertyKey, never>; Returns: string }
      ping: { Args: Record<PropertyKey, never>; Returns: number }
      request_resend: { Args: { p_event_id: string }; Returns: undefined }
      review_proposal: {
        Args: {
          p_decision: string
          p_id: string
          p_reason?: string
          p_resolutions?: Json
        }
        Returns: Json
      }
      roll_gacha: {
        Args: { p_count: number; p_request_id: string }
        Returns: Json
      }
      save_dish: { Args: { p_dish: Json }; Returns: string }
      save_holiday: {
        Args: { p_date: string; p_id: string; p_name: string; p_source: string }
        Returns: string
      }
      save_menus: {
        Args: { p_menus: Json; p_resolutions?: Json; p_source?: string }
        Returns: Json
      }
      set_dish_status: {
        Args: { p_confirm?: boolean; p_id: string; p_status: string }
        Returns: Json
      }
      share_menus: { Args: { p_menu_ids: string[] }; Returns: string }
      shopping_suggestions: {
        Args: { p_from: string; p_to: string }
        Returns: Json
      }
      suggest_menus: {
        Args: {
          p_dates: string[]
          p_include_special: boolean
          p_slots: Database["public"]["Enums"]["meal_slot"][]
        }
        Returns: Json
      }
      tier_of: {
        Args: { c: Database["public"]["Enums"]["dish_category"] }
        Returns: Database["public"]["Enums"]["gacha_tier"]
      }
      toggle_bought: {
        Args: { p_item_id: string; p_value: boolean }
        Returns: string
      }
      update_display_name: { Args: { p_name: string }; Returns: undefined }
    }
    Enums: {
      dish_category:
        | "special"
        | "canh"
        | "mon_man"
        | "rau"
        | "mon_sang"
        | "mon_phu"
        | "an_vat"
        | "trang_mieng"
      gacha_tier: "blue" | "purple" | "gold" | "rainbow"
      meal_slot: "sang" | "trua" | "toi" | "phu" | "ca_ngay"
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
      dish_category: [
        "special",
        "canh",
        "mon_man",
        "rau",
        "mon_sang",
        "mon_phu",
        "an_vat",
        "trang_mieng",
      ],
      gacha_tier: ["blue", "purple", "gold", "rainbow"],
      meal_slot: ["sang", "trua", "toi", "phu", "ca_ngay"],
    },
  },
} as const
