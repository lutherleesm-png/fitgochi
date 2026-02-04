/**
 * Supabase Database Types
 *
 * FitGotchi 데이터베이스 스키마 타입 정의
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      // 유저 프로필
      profiles: {
        Row: {
          id: string;
          email: string | null;
          name: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email?: string | null;
          name?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string | null;
          name?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };

      // 펫 (캐릭터)
      pets: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          generation: number;
          dna: Json;
          evolution_state: Json | null;
          created_at: string;
          last_evolved_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          generation?: number;
          dna: Json;
          evolution_state?: Json | null;
          created_at?: string;
          last_evolved_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          generation?: number;
          dna?: Json;
          evolution_state?: Json | null;
          created_at?: string;
          last_evolved_at?: string | null;
        };
      };

      // 일일 로그
      daily_logs: {
        Row: {
          id: string;
          user_id: string;
          date: string;
          done: boolean;
          diary: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          date: string;
          done?: boolean;
          diary?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          date?: string;
          done?: boolean;
          diary?: string | null;
          created_at?: string;
        };
      };

      // 활동 로그
      activity_logs: {
        Row: {
          id: string;
          user_id: string;
          date: string;
          raw_input: string;
          parsed_activities: Json;
          attribute_gains: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          date: string;
          raw_input: string;
          parsed_activities: Json;
          attribute_gains: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          date?: string;
          raw_input?: string;
          parsed_activities?: Json;
          attribute_gains?: Json;
          created_at?: string;
        };
      };

      // 캐릭터 이미지 메타데이터
      character_images: {
        Row: {
          id: string;
          user_id: string;
          pet_id: string;
          stage: number;
          storage_path: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          pet_id: string;
          stage: number;
          storage_path: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          pet_id?: string;
          stage?: number;
          storage_path?: string;
          created_at?: string;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
  };
}

// 편의를 위한 타입 별칭
export type Profile = Database['public']['Tables']['profiles']['Row'];
export type Pet = Database['public']['Tables']['pets']['Row'];
export type DailyLog = Database['public']['Tables']['daily_logs']['Row'];
export type ActivityLog = Database['public']['Tables']['activity_logs']['Row'];
export type CharacterImage = Database['public']['Tables']['character_images']['Row'];
