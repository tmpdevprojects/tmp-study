import { getSupabase } from './supabase';

export type SavedCourse = {
  key: string;
  bookmarked?: boolean;
  subjectId: string;
  qualification: string;
  boardId: string;
  courseVariantId: string;
  scienceRoute: string;
  tier: string;
  trackId: string;
  /** Legacy combined selector value kept only to read old local/cloud payloads. */
  track?: string;
  legacyIdentity?: boolean;
  topic: string;
  lastOpenedAt: string;
};

export type CourseQuizProgress = { attempts: number; correct: number };

export type ProgressState = {
  savedCourses: SavedCourse[];
  lastCourseKey: string | null;
  cardsReviewed: number;
  quizAttempts: number;
  quizCorrect: number;
  quizByCourse: Record<string, CourseQuizProgress>;
  reviews: Record<string, 'again' | 'good' | 'easy'>;
  completedLessons: string[];
  lastStudied: string | null;
};

export const EMPTY_PROGRESS: ProgressState = {
  savedCourses: [],
  lastCourseKey: null,
  cardsReviewed: 0,
  quizAttempts: 0,
  quizCorrect: 0,
  quizByCourse: {},
  reviews: {},
  completedLessons: [],
  lastStudied: null,
};

const LOCAL_KEY = 'tmp-study:progress:v1';

function localKey(ownerId: string | null): string {
  return `${LOCAL_KEY}:${ownerId || 'guest'}`;
}

function normalizeSavedCourse(value: unknown): SavedCourse | null {
  if (!value || typeof value !== 'object') return null;
  const row = value as Partial<SavedCourse>;
  if (!row.subjectId || !row.qualification || !row.boardId) return null;
  const oldTrack = typeof row.track === 'string' ? row.track : '';
  const hasVariantIdentity = typeof row.courseVariantId === 'string' && Boolean(row.courseVariantId);
  const scienceRoute = row.scienceRoute || (['Combined Science', 'Triple Science'].includes(oldTrack) ? oldTrack : '');
  const tier = row.tier || (['Foundation', 'Higher'].includes(oldTrack) ? oldTrack : '');
  const trackId = row.trackId || (tier === 'Foundation' ? 'foundation-tier' : tier === 'Higher' ? 'higher-tier' : 'default');
  return {
    key: row.key || `${row.qualification}:${row.boardId}:${oldTrack}:${row.subjectId}`,
    bookmarked: Boolean(row.bookmarked),
    subjectId: row.subjectId,
    qualification: row.qualification,
    boardId: row.boardId,
    courseVariantId: row.courseVariantId || '',
    scienceRoute,
    tier,
    trackId,
    track: oldTrack || [tier, scienceRoute].filter(Boolean).join(' · ') || 'Standard',
    legacyIdentity: row.legacyIdentity ?? !hasVariantIdentity,
    topic: row.topic || 'Overview',
    lastOpenedAt: row.lastOpenedAt || '',
  };
}

function normalizeProgress(saved: Partial<ProgressState> | null | undefined): ProgressState {
  const savedCourses = Array.isArray(saved?.savedCourses)
    ? saved.savedCourses.map(normalizeSavedCourse).filter((course): course is SavedCourse => Boolean(course))
    : [];
  return {
    ...EMPTY_PROGRESS,
    ...(saved || {}),
    savedCourses,
    lastCourseKey: saved?.lastCourseKey || null,
    quizByCourse: saved?.quizByCourse || {},
    reviews: saved?.reviews || {},
    completedLessons: Array.isArray(saved?.completedLessons) ? saved.completedLessons : [],
  };
}

export function readLocalProgress(ownerId: string | null = null): ProgressState {
  try {
    const scopedKey = localKey(ownerId);
    const existing = localStorage.getItem(scopedKey) || (!ownerId ? localStorage.getItem(LOCAL_KEY) : null);
    const saved = JSON.parse(existing || 'null') as Partial<ProgressState> | null;
    if (!ownerId && saved && !localStorage.getItem(scopedKey)) localStorage.setItem(scopedKey, JSON.stringify(saved));
    return normalizeProgress(saved);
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
  if (!data?.payload) return null;
  return normalizeProgress(data.payload as Partial<ProgressState>);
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
