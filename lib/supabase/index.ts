/**
 * Supabase Module Exports
 */

export { createClient } from './client';
export { createClient as createServerClient } from './server';
export * from './db';
export type { Database, Profile } from './types';
export type {
  CharacterImage as CharacterImageMeta,
} from './types';
