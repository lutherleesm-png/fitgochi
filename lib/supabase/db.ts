/**
 * Supabase Database Utilities
 *
 * 기존 Dexie.js (IndexedDB) API와 유사한 인터페이스 제공
 */

import { createClient } from './client';
import { CharacterDNA } from '../ai/dna';
import {
  EvolutionState,
  Attribute,
  ParsedActivity,
  createInitialEvolutionState,
} from '../ai/evolutionSystem';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SupabaseResponse = any;

// ============================================
// 타입 정의
// ============================================

export interface DailyLog {
  id?: string;
  date: string;
  done: boolean;
  diary: string | null;
}

export interface Pet {
  id?: string;
  name: string;
  generation: number;
  dna: CharacterDNA;
  evolutionState: EvolutionState | null;
  createdAt: string;
  lastEvolvedAt: string | null;
}

export interface ActivityLogInput {
  date: string;
  rawInput: string;
  parsedActivities: ParsedActivity[];
  attributeGains: Partial<Record<Attribute, number>>;
}

export interface ActivityLog extends ActivityLogInput {
  id: string;
  createdAt: string;
}

// ============================================
// Daily Logs
// ============================================

export async function getTodayString(): Promise<string> {
  const today = new Date();
  return today.toISOString().split('T')[0];
}

export async function getMonthLogs(year: number, month: number): Promise<DailyLog[]> {
  const supabase = createClient();
  const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
  const endDate = `${year}-${String(month).padStart(2, '0')}-31`;

  const { data, error } = await supabase
    .from('daily_logs')
    .select('id, date, done, diary')
    .gte('date', startDate)
    .lte('date', endDate)
    .order('date') as SupabaseResponse;

  if (error) throw error;
  return data || [];
}

export async function getLogByDate(date: string): Promise<DailyLog | null> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from('daily_logs')
    .select('id, date, done, diary')
    .eq('date', date)
    .single() as SupabaseResponse;

  if (error && error.code !== 'PGRST116') throw error;
  return data;
}

export async function saveLog(log: DailyLog): Promise<void> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) throw new Error('Not authenticated');

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase
    .from('daily_logs') as any)
    .upsert({
      user_id: user.id,
      date: log.date,
      done: log.done,
      diary: log.diary,
    }, {
      onConflict: 'user_id,date',
    });

  if (error) throw error;
}

// ============================================
// Pet (Character)
// ============================================

export async function getCurrentPet(): Promise<Pet | null> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from('pets')
    .select('*')
    .single() as SupabaseResponse;

  if (error && error.code !== 'PGRST116') throw error;
  if (!data) return null;

  return {
    id: data.id,
    name: data.name,
    generation: data.generation,
    dna: data.dna as CharacterDNA,
    evolutionState: data.evolution_state as EvolutionState | null,
    createdAt: data.created_at,
    lastEvolvedAt: data.last_evolved_at,
  };
}

export async function savePet(pet: Omit<Pet, 'id' | 'createdAt'>): Promise<string> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) throw new Error('Not authenticated');

  const existing = await getCurrentPet();

  if (existing?.id) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase.from('pets') as any)
      .update({
        name: pet.name,
        generation: pet.generation,
        dna: pet.dna,
        evolution_state: pet.evolutionState,
        last_evolved_at: pet.lastEvolvedAt,
      })
      .eq('id', existing.id);

    if (error) throw error;
    return existing.id;
  } else {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase.from('pets') as any)
      .insert({
        user_id: user.id,
        name: pet.name,
        generation: pet.generation,
        dna: pet.dna,
        evolution_state: pet.evolutionState || createInitialEvolutionState(),
        last_evolved_at: pet.lastEvolvedAt,
      })
      .select('id')
      .single();

    if (error) throw error;
    return data.id;
  }
}

export async function updatePetEvolution(generation: number): Promise<void> {
  const supabase = createClient();
  const pet = await getCurrentPet();

  if (!pet?.id) throw new Error('No pet found');

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('pets') as any)
    .update({
      generation,
      last_evolved_at: new Date().toISOString(),
    })
    .eq('id', pet.id);

  if (error) throw error;
}

export async function updatePetEvolutionState(evolutionState: EvolutionState): Promise<void> {
  const supabase = createClient();
  const pet = await getCurrentPet();

  if (!pet?.id) throw new Error('No pet found');

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('pets') as any)
    .update({ evolution_state: evolutionState })
    .eq('id', pet.id);

  if (error) throw error;
}

// ============================================
// Workout Count
// ============================================

export async function getWorkoutCount(): Promise<number> {
  const supabase = createClient();
  const pet = await getCurrentPet();

  if (!pet) return 0;

  const lastEvolvedDate = pet.lastEvolvedAt
    ? pet.lastEvolvedAt.split('T')[0]
    : pet.createdAt.split('T')[0];

  const { count, error } = await supabase
    .from('daily_logs')
    .select('*', { count: 'exact', head: true })
    .eq('done', true)
    .gt('date', lastEvolvedDate) as SupabaseResponse;

  if (error) throw error;
  return count || 0;
}

export async function getTotalWorkoutCount(): Promise<number> {
  const supabase = createClient();

  const { count, error } = await supabase
    .from('daily_logs')
    .select('*', { count: 'exact', head: true })
    .eq('done', true) as SupabaseResponse;

  if (error) throw error;
  return count || 0;
}

// ============================================
// Activity Logs (Evolution Track)
// ============================================

export async function saveActivityLog(log: ActivityLogInput): Promise<string> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) throw new Error('Not authenticated');

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase.from('activity_logs') as any)
    .insert({
      user_id: user.id,
      date: log.date,
      raw_input: log.rawInput,
      parsed_activities: log.parsedActivities,
      attribute_gains: log.attributeGains,
    })
    .select('id')
    .single();

  if (error) throw error;
  return data.id;
}

export async function getActivityLogsByDate(date: string): Promise<ActivityLog[]> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from('activity_logs')
    .select('*')
    .eq('date', date)
    .order('created_at', { ascending: false }) as SupabaseResponse;

  if (error) throw error;

  return (data || []).map((log: SupabaseResponse) => ({
    id: log.id,
    date: log.date,
    rawInput: log.raw_input,
    parsedActivities: log.parsed_activities as ParsedActivity[],
    attributeGains: log.attribute_gains as Partial<Record<Attribute, number>>,
    createdAt: log.created_at,
  }));
}

export async function getRecentActivityLogs(limit: number = 10): Promise<ActivityLog[]> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from('activity_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit) as SupabaseResponse;

  if (error) throw error;

  return (data || []).map((log: SupabaseResponse) => ({
    id: log.id,
    date: log.date,
    rawInput: log.raw_input,
    parsedActivities: log.parsed_activities as ParsedActivity[],
    attributeGains: log.attribute_gains as Partial<Record<Attribute, number>>,
    createdAt: log.created_at,
  }));
}

// ============================================
// Character Images (Storage)
// ============================================

export async function saveCharacterImage(
  petId: string,
  stage: number,
  imageBlob: Blob
): Promise<string> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) throw new Error('Not authenticated');

  const storagePath = `${user.id}/${petId}/stage_${stage}.png`;

  const { error: uploadError } = await supabase.storage
    .from('character-images')
    .upload(storagePath, imageBlob, {
      contentType: 'image/png',
      upsert: true,
    });

  if (uploadError) throw uploadError;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error: dbError } = await (supabase.from('character_images') as any)
    .upsert({
      user_id: user.id,
      pet_id: petId,
      stage,
      storage_path: storagePath,
    }, {
      onConflict: 'pet_id,stage',
    });

  if (dbError) throw dbError;

  return storagePath;
}

export async function getCharacterImageUrl(
  petId: string,
  stage: number
): Promise<string | null> {
  const supabase = createClient();

  const { data: imageData, error } = await supabase
    .from('character_images')
    .select('storage_path')
    .eq('pet_id', petId)
    .eq('stage', stage)
    .single() as SupabaseResponse;

  if (error || !imageData) return null;

  const { data } = supabase.storage
    .from('character-images')
    .getPublicUrl(imageData.storage_path);

  return data.publicUrl;
}

export async function getCharacterImageBlob(
  petId: string,
  stage: number
): Promise<Blob | null> {
  const supabase = createClient();

  const { data: imageData, error: metaError } = await supabase
    .from('character_images')
    .select('storage_path')
    .eq('pet_id', petId)
    .eq('stage', stage)
    .single() as SupabaseResponse;

  if (metaError || !imageData) return null;

  const { data, error } = await supabase.storage
    .from('character-images')
    .download(imageData.storage_path);

  if (error) return null;
  return data;
}
