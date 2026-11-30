import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';

export type SupabasePublicConfig = { url: string; publishableKey: string };
const CONFIG_KEY = 'tmp-study:supabase-public-config:v1';
let activeClient: SupabaseClient | null = null;
let activeFingerprint = '';

function envConfig(): SupabasePublicConfig {
  return {
    url: import.meta.env.VITE_SUPABASE_URL || '',
    publishableKey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || '',
  };
}

export function getSupabaseConfig(): SupabasePublicConfig {
  const defaults = envConfig();
  try {
    const saved = JSON.parse(localStorage.getItem(CONFIG_KEY) || '{}') as Partial<SupabasePublicConfig>;
    return { url: saved.url || defaults.url, publishableKey: saved.publishableKey || defaults.publishableKey };
  } catch {
    return defaults;
  }
}

export function saveSupabaseConfig(config: SupabasePublicConfig): void {
  const url = config.url.trim().replace(/\/$/, '');
  const publishableKey = config.publishableKey.trim();
  const isPublicKey = publishableKey.startsWith('sb_publishable_') || publishableKey.startsWith('eyJ');
  if (!/^https:\/\/[a-zA-Z0-9.-]+$/.test(url)) throw new Error('Enter the HTTPS project URL from your Supabase project.');
  if (!isPublicKey) throw new Error('Use a Supabase publishable key (or legacy anon key). Never enter a secret or service_role key here.');
  localStorage.setItem(CONFIG_KEY, JSON.stringify({ url, publishableKey }));
  activeClient = null;
  activeFingerprint = '';
}

export function hasSupabaseConfig(): boolean {
  const { url, publishableKey } = getSupabaseConfig();
  return Boolean(url && publishableKey);
}

export function getSupabase(): SupabaseClient | null {
  const config = getSupabaseConfig();
  if (!config.url || !config.publishableKey) return null;
  const fingerprint = `${config.url}|${config.publishableKey}`;
  if (!activeClient || fingerprint !== activeFingerprint) {
    activeClient = createClient(config.url, config.publishableKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    });
    activeFingerprint = fingerprint;
  }
  return activeClient;
}

export async function signUp(email: string, password: string) {
  const client = getSupabase();
  if (!client) throw new Error('Connect your Supabase project first in Account settings.');
  return client.auth.signUp({ email, password, options: { emailRedirectTo: window.location.href } });
}

export async function signIn(email: string, password: string) {
  const client = getSupabase();
  if (!client) throw new Error('Connect your Supabase project first in Account settings.');
  return client.auth.signInWithPassword({ email, password });
}

export async function signOut() {
  const client = getSupabase();
  if (client) await client.auth.signOut();
}

export async function getCurrentUser(): Promise<User | null> {
  const client = getSupabase();
  if (!client) return null;
  const { data } = await client.auth.getUser();
  return data.user;
}
