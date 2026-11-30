import { getSupabase } from './supabase';

export type ProgressState = {
  cardsReviewed: number;
  quizAttempts: number;
  quizCorrect: number;
  reviews: Record<string, 'again' | 'good' | 'easy'>;
  completedLessons: string[];
  lastStudied: string | null;
};

export const EMPTY_PROGRESS: ProgressState = {
  cardsReviewed: 0,
  quizAttempts: 0,
  quizCorrect: 0,
  reviews: {},
  completedLessons: [],
  lastStudied: null,
};

const LOCAL_KEY = 'tmp-study:progress:v1';

function localKey(ownerId: string | null): string {
  return `${LOCAL_KEY}:${ownerId || 'guest'}`;
}

export function readLocalProgress(ownerId: string | null = null): ProgressState {
  try {
    const scopedKey = localKey(ownerId);
    const existing = localStorage.getItem(scopedKey) || (!ownerId ? localStorage.getItem(LOCAL_KEY) : null);
    const saved = JSON.parse(existing || 'null') as Partial<ProgressState> | null;
    if (!ownerId && saved && !localStorage.getItem(scopedKey)) localStorage.setItem(scopedKey, JSON.stringify(saved));
    return { ...EMPTY_PROGRESS, ...(saved || {}), reviews: saved?.reviews || {}, completedLessons: saved?.completedLessons || [] };
  } catch {
    return EMPTY_PROGRESS;
  }
}

export function writeLocalProgress(progress: ProgressState, ownerId: string | null = null): void {
  localStorage.setItem(localKey(ownerId), JSON.stringify(progress));
}

export async function fetchCloudProgress(expectedUserId?: string): Promise<ProgressState | null> {
  const client = getSupabase();
  if (!client) return null;
  const { data: userResult } = await client.auth.getUser();
  const user = userResult.user;
  if (!user || (expectedUserId && user.id !== expectedUserId)) return null;
  const { data, error } = await client.from('study_progress').select('payload').eq('user_id', user.id).eq('item_id', 'revision-state').maybeSingle();
  if (error) throw error;
  return data?.payload ? ({ ...EMPTY_PROGRESS, ...data.payload } as ProgressState) : null;
}

export async function pushCloudProgress(progress: ProgressState, expectedUserId?: string): Promise<void> {
  const client = getSupabase();
  if (!client) return;
  const { data: userResult } = await client.auth.getUser();
  const user = userResult.user;
  if (!user || (expectedUserId && user.id !== expectedUserId)) return;
  const { error } = await client.from('study_progress').upsert({ user_id: user.id, item_id: 'revision-state', payload: progress, updated_at: new Date().toISOString() }, { onConflict: 'user_id,item_id' });
  if (error) throw error;
}
