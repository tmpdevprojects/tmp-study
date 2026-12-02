import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Brain, Check, CheckCircle2, ChevronDown, Download,
  CircleHelp, Clock3, Code2, Command, Compass, Copy, FileQuestion, Flame, GraduationCap, Layers3,
  LibraryBig, LogIn, LogOut, Menu, MessageCircle, RotateCcw, Search, Settings2, ShieldCheck,
  Moon, Printer, Sparkles, Star, Sun, Target, X,
} from 'lucide-react';
import PuterAccountPanel from './components/PuterAccountPanel';
import { BOARDS, QUALIFICATIONS, SUBJECTS, T_LEVEL_SUBJECTS, V_LEVEL_NOTE, type QualificationId, type Subject } from './data/catalog';
import { FLASHCARDS, LESSONS, QUIZZES, type Flashcard, type Question } from './data/study';
import { CONTENT_BANK_FLASHCARDS, CONTENT_BANK_QUESTIONS } from './data/bank';
import { loadCourseBank, type PublicCourseBank } from './data/bank/public-loader';
import { COURSE_PACKS } from './data/course-roster';
import { courseProgressKey, sameCourseIdentity, studyProgressKey, type CourseIdentity } from './data/course-identity';
import { MINIMUM_MOCK_PAPER_MARKS, setPuterProgressCallback, loadPuter, askPuter, createPracticeCards, createPracticeQuiz, createMockPaper, getMockPaperProfile, markMockPaper, suggestPracticeSubtopics, type GeneratedMockMark, type GeneratedMockQuestion } from './lib/puter';
import { EMPTY_PROGRESS, fetchCloudProgress, pushCloudProgress, readLocalProgress, writeLocalProgress, type ProgressState, type SavedCourse } from './lib/progress';
import { getCurrentUser, getSupabase, getSupabaseConfig, hasSupabaseConfig, saveSupabaseConfig, signIn, signOut, signUp } from './lib/supabase';
import type { User } from '@supabase/supabase-js';

type Tab = 'home' | 'explore' | 'course' | 'flashcards' | 'quiz' | 'mocks' | 'coursework' | 'ai' | 'account';
type Theme = 'light' | 'dark';
type MockExamSession = { scopeKey: string; profileId: string; paperVariantLabel?: string; coverageMode: 'course' | 'topic'; coveredTopics: string[]; questions: GeneratedMockQuestion[]; answers: string[]; instructions: string[]; durationMinutes: number; submitted: boolean; marking: boolean; results: GeneratedMockMark[] | null };
const TAB_LABELS: Record<Tab, string> = { home: 'Home', explore: 'Explore subjects', course: 'Course room', flashcards: 'Flashcards', quiz: 'Quick quiz', mocks: 'Mock exams', coursework: 'Coursework studio', ai: 'Study assistant', account: 'Account & settings' };
const SETUP_SQL = `create table if not exists public.study_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  item_id text not null,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, item_id)
);
alter table public.study_progress enable row level security;
revoke all on table public.study_progress from anon, authenticated;
grant select, insert, update on table public.study_progress to authenticated;
drop policy if exists "read own study progress" on public.study_progress;
drop policy if exists "insert own study progress" on public.study_progress;
drop policy if exists "update own study progress" on public.study_progress;
drop policy if exists "delete own study progress" on public.study_progress;
create policy "read own study progress" on public.study_progress for select to authenticated using ((select auth.uid()) = user_id);
create policy "insert own study progress" on public.study_progress for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "update own study progress" on public.study_progress for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);`;

function TMPMark({ small = false }: { small?: boolean }) {
  return <span className={`brand-mark ${small ? 'brand-mark-small' : ''}`} aria-hidden="true"><span>T</span><i /><i /><i /></span>;
}
function NavIcon({ tab }: { tab: Tab }) {
  const common = { size: 18, strokeWidth: 1.8 };
  const icons: Record<Tab, JSX.Element> = {
    home: <Layers3 {...common} />, explore: <Compass {...common} />, course: <BookOpen {...common} />,
    flashcards: <LibraryBig {...common} />, quiz: <FileQuestion {...common} />, mocks: <FileQuestion {...common} />, coursework: <Target {...common} />,
    ai: <Sparkles {...common} />, account: <Settings2 {...common} />,
  };
  return icons[tab];
}
function timeGreeting() {
  const hour = new Date().getHours();
  return hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
}
function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return [hours ? `${hours} hour${hours === 1 ? '' : 's'}` : '', remainingMinutes ? `${remainingMinutes} minute${remainingMinutes === 1 ? '' : 's'}` : ''].filter(Boolean).join(' ') || '0 minutes';
}
function readableError(error: unknown): string {
  if (error instanceof Error) return error.message;
  return 'Something went wrong. Please try again.';
}
const AssistantMarkdown = lazy(() => import('./lib/AssistantMarkdown'));
function questionSubtopic(question: Question & { tag?: string; track?: string }): string {
  if (question.tag) return question.tag.replace(/^(Foundation|Higher) · /, '');
  const text = question.question.toLowerCase();
  if (/quadratic sequence|nth term.*n²|nth term.*n\^2/.test(text)) return 'quadratic sequences';
  if (/sequence|nth term|next term/.test(text)) return 'sequences';
  if (/factoris/.test(text)) return question.track === 'Higher' && /x²|quadratic/.test(text) ? 'factorising quadratics' : 'factorising';
  if (/inequal|[≤≥]| > | < /.test(text)) return 'inequalities';
  if (/simultaneous|solve .* and .*y/.test(text)) return 'simultaneous equations';
  if (/gradient/.test(text)) return 'gradients';
  if (/rearrange|make .* subject/.test(text)) return 'rearranging formulae';
  if (/f\(|function/.test(text)) return 'functions';
  if (/expand/.test(text)) return question.track === 'Higher' ? 'expanding quadratics' : 'expanding';
  if (/simplif/.test(text)) return 'simplifying';
  if (/factor/.test(text)) return 'factorising';
  if (/equation|solve/.test(text)) return question.track === 'Higher' && /x²|quadratic/.test(text) ? 'quadratic equations' : 'equations';
  if (/formula|perimeter/.test(text)) return 'formulae';
  if (/evaluate|substitut|when a =|find .*a/.test(text)) return 'substitution';
  if (/line|equation of a line/.test(text)) return 'straight lines';
  return 'core practice';
}
function hasExplicitScope(item: object): boolean {
  const scope = item as { qualification?: string; board?: string; track?: string; courseVariantId?: string; scienceRoute?: string; tier?: string; trackId?: string };
  return Boolean(scope.qualification || scope.board || scope.track || scope.courseVariantId || scope.scienceRoute || scope.tier || scope.trackId);
}
function contentMatchesScope(item: object, identity: CourseIdentity): boolean {
  const scope = item as { qualification?: string; board?: string; track?: string; courseVariantId?: string; scienceRoute?: string; tier?: string; trackId?: string };
  if (scope.qualification && scope.qualification !== identity.qualification) return false;
  if (scope.board && scope.board !== identity.boardId) return false;
  if (scope.courseVariantId && scope.courseVariantId !== identity.courseVariantId) return false;
  if (scope.scienceRoute && scope.scienceRoute !== identity.scienceRoute) return false;
  if (scope.tier && scope.tier !== identity.tier) return false;
  if (scope.trackId && scope.trackId !== identity.trackId) return false;
  if (identity.tier === 'Foundation' && scope.track === 'Higher') return false;
  if (scope.track === 'Combined Science' && identity.scienceRoute !== 'Combined Science') return false;
  if (scope.track === 'Triple Science' && identity.scienceRoute !== 'Triple Science') return false;
  // Higher is cumulative: it can include Foundation items as prerequisite review.
  return true;
}
function mockQuestionNumber(questions: GeneratedMockQuestion[], index: number): number {
  const section = questions[index]?.section;
  if (!section) return index + 1;
  return questions.slice(0, index).filter((question) => question.section === section).length + 1;
}
function MockExamDiagram({ diagram }: { diagram: NonNullable<GeneratedMockQuestion['diagram']> }) {
  const label = (index: number) => diagram.labels[index] || '?';
  const style = { stroke: '#302d34', strokeWidth: 2.2, fill: 'none' };
  const positions = [[100, 14], [23, 111], [177, 111], [100, 152], [21, 59], [179, 59], [100, 78], [100, 180]] as const;
  if (diagram.type === 'coordinate-grid') {
    const mapX = (value: number) => 24 + (value + 5) * 15.2;
    const mapY = (value: number) => 164 - (value + 5) * 15.2;
    return <figure className="mock-diagram"><svg viewBox="0 0 200 190" role="img" aria-label={diagram.altText}><title>{diagram.altText}</title>{Array.from({ length: 11 }, (_, index) => <g key={index}><line x1={mapX(index - 5)} y1="12" x2={mapX(index - 5)} y2="164" className="diagram-gridline" /><line x1="24" y1={mapY(index - 5)} x2="176" y2={mapY(index - 5)} className="diagram-gridline" /></g>)}<line x1="24" y1={mapY(0)} x2="180" y2={mapY(0)} className="diagram-axis" /><line x1={mapX(0)} y1="168" x2={mapX(0)} y2="10" className="diagram-axis" />{diagram.points?.map(([x, y], index) => <g key={`${x},${y}`}><circle cx={mapX(x)} cy={mapY(y)} r="3.5" className="diagram-point" /><text x={mapX(x) + 5} y={mapY(y) - 6} className="diagram-label">{label(index)}</text></g>)}</svg><figcaption>{diagram.altText}</figcaption></figure>;
  }
  if (diagram.type === 'number-line') return <figure className="mock-diagram"><svg viewBox="0 0 200 190" role="img" aria-label={diagram.altText}><title>{diagram.altText}</title><line x1="20" y1="90" x2="180" y2="90" style={style} />{Array.from({ length: 9 }, (_, index) => <g key={index}><line x1={20 + index * 20} y1="82" x2={20 + index * 20} y2="98" style={style} />{diagram.labels[index] && <text x={20 + index * 20} y="118" textAnchor="middle" className="diagram-label">{diagram.labels[index]}</text>}</g>)}</svg><figcaption>{diagram.altText}</figcaption></figure>;
  if (diagram.type === 'circle') return <figure className="mock-diagram"><svg viewBox="0 0 200 190" role="img" aria-label={diagram.altText}><title>{diagram.altText}</title><circle cx="100" cy="88" r="58" style={style} /><line x1="100" y1="88" x2="158" y2="88" style={style} /><circle cx="100" cy="88" r="2.6" className="diagram-point" /><text x="127" y="81" className="diagram-label">{label(0)}</text><text x="79" y="160" className="diagram-label">{label(1)}</text></svg><figcaption>{diagram.altText}</figcaption></figure>;
  const points = diagram.type === 'triangle' ? [[100, 20], [30, 145], [170, 145]] : diagram.type === 'rectangle' ? [[35, 35], [165, 35], [165, 145], [35, 145]] : [[48, 42], [153, 26], [174, 136], [61, 153]];
  return <figure className="mock-diagram"><svg viewBox="0 0 200 190" role="img" aria-label={diagram.altText}><title>{diagram.altText}</title><polygon points={points.map((point) => point.join(',')).join(' ')} style={style} />{positions.slice(0, points.length).map(([x, y], index) => <text key={index} x={x} y={y} textAnchor="middle" className="diagram-label">{label(index)}</text>)}</svg><figcaption>{diagram.altText}</figcaption></figure>;
}

function App() {
  const [tab, setTab] = useState<Tab>(() => (location.hash.replace('#/', '') as Tab) || 'home');
  const [qualification, setQualification] = useState<QualificationId>('GCSE');
  const [boardId, setBoardId] = useState('aqa');
  const [courseVariantId, setCourseVariantId] = useState('');
  const [scienceRoute, setScienceRoute] = useState('');
  const [tier, setTier] = useState('');
  const [subjectId, setSubjectId] = useState('mathematics');
  const [topic, setTopic] = useState('Algebra');
  const [searchTerm, setSearchTerm] = useState('');
  const [progress, setProgress] = useState<ProgressState>(() => readLocalProgress());
  const [loadedProgressOwner, setLoadedProgressOwner] = useState('pending');
  const [courseBank, setCourseBank] = useState<PublicCourseBank | null>(null);
  const [courseBankLoading, setCourseBankLoading] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authTick, setAuthTick] = useState(0);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authMode, setAuthMode] = useState<'sign-in' | 'sign-up'>('sign-in');
  const [authBusy, setAuthBusy] = useState(false);
  const [configUrl, setConfigUrl] = useState(getSupabaseConfig().url);
  const [configKey, setConfigKey] = useState(getSupabaseConfig().publishableKey);
  const [showKey, setShowKey] = useState(false);
  const [showSql, setShowSql] = useState(false);
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [reviewed, setReviewed] = useState<Record<string, 'again' | 'good' | 'easy'>>({});
  const [generatedCards, setGeneratedCards] = useState<{ scopeKey: string; items: Flashcard[] } | null>(null);
  const [quizItems, setQuizItems] = useState<{ scopeKey: string; items: Question[] } | null>(null);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizChoice, setQuizChoice] = useState<number | null>(null);
  const [quizDone, setQuizDone] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [aiFocus, setAiFocus] = useState('');
  const [aiSourceMaterial, setAiSourceMaterial] = useState('');
  const [suggestedSubtopics, setSuggestedSubtopics] = useState<{ scopeKey: string; items: string[] } | null>(null);
  const [selectedSubtopics, setSelectedSubtopics] = useState<string[]>([]);
  const [mockExam, setMockExam] = useState<MockExamSession | null>(null);
  const [mockCalculatorMode, setMockCalculatorMode] = useState<'calculator' | 'non-calculator'>('non-calculator');
  const [mockCoverage, setMockCoverage] = useState<'course' | 'topic'>('course');
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiOutput, setAiOutput] = useState<{ scopeKey: string; text: string } | null>(null);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiModelProgress, setAiModelProgress] = useState('');
  const [toast, setToast] = useState('');
  const [navOpen, setNavOpen] = useState(false);
  const [showAllSavedCourses, setShowAllSavedCourses] = useState(false);
  const [legacySelectionPending, setLegacySelectionPending] = useState(false);
  const [courseTab, setCourseTab] = useState<'overview' | 'lesson' | 'resources'>('overview');
  const [authStateReady, setAuthStateReady] = useState(false);
  const [theme, setTheme] = useState<Theme>(() => {
    try {
      const saved = localStorage.getItem('tmp-study:theme:v1');
      if (saved === 'dark' || saved === 'light') return saved;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch { return 'light'; }
  });

  useEffect(() => {
    setPuterProgressCallback(setAiModelProgress);
    void loadPuter().catch(() => undefined);
    return () => setPuterProgressCallback(null);
  }, []);

  const selectedSubject = SUBJECTS.find((item) => item.id === subjectId) || SUBJECTS[0];
  const selectedBoard = BOARDS.find((item) => item.id === boardId) || BOARDS[0];
  const track = [scienceRoute, tier].filter(Boolean).join(' · ') || 'Standard';
  const coursePacks = useMemo(() => COURSE_PACKS.filter((pack) => pack.qualification === qualification && pack.boardId === boardId && pack.subjectId === subjectId), [qualification, boardId, subjectId]);
  const selectedCoursePack = coursePacks.find((pack) => pack.courseVariantId === courseVariantId && pack.scienceRoute === scienceRoute && pack.tier === tier) || null;
  const courseIdentity: CourseIdentity = {
    boardId, qualification, subjectId,
    courseVariantId: selectedCoursePack?.courseVariantId || courseVariantId,
    scienceRoute: selectedCoursePack?.scienceRoute || scienceRoute,
    tier: selectedCoursePack?.tier || tier,
    trackId: selectedCoursePack?.trackId || (tier === 'Foundation' ? 'foundation-tier' : tier === 'Higher' ? 'higher-tier' : 'default'),
  };
  const studyContextKey = studyProgressKey(courseIdentity, topic);
  const studyContextKeyRef = useRef(studyContextKey);
  const aiRequestSequence = useRef(0);
  studyContextKeyRef.current = studyContextKey;
  const selectedCourseBank = courseBank && sameCourseIdentity(courseBank, courseIdentity) ? courseBank : null;
  const currentCourseLabel = `${qualification} · ${selectedSubject.title}`;
  const savedCourseContext = (course: SavedCourse) => {
    const rosterPack = COURSE_PACKS.find((pack) => pack.key === course.key);
    const variant = rosterPack?.courseVariant || course.courseVariantId;
    const codes = rosterPack?.courseCodes.join('/');
    const trackLabel = rosterPack?.trackLabel;
    return [...new Set([variant, codes, trackLabel, course.scienceRoute, course.tier].filter(Boolean))].join(' · ');
  };
  const allCourseSubjects = useMemo(() => {
    const all = SUBJECTS.filter((item) => item.qualifications.includes(qualification));
    const auditedForBoard = COURSE_PACKS.filter((pack) => pack.qualification === qualification && pack.boardId === boardId);
    return all.filter((item) => auditedForBoard.some((pack) => pack.subjectId === item.id));
  }, [qualification, boardId]);
  const visibleSubjects = useMemo(() => allCourseSubjects.filter((item) => `${item.title} ${item.group} ${item.intro}`.toLowerCase().includes(searchTerm.toLowerCase())), [allCourseSubjects, searchTerm]);
  const topicKey = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, '');
  const publicScopedCards = selectedCourseBank ? selectedCourseBank.flashcards.map((card) => ({ ...card, subjectId: selectedCourseBank.subjectId, qualification: selectedCourseBank.qualification, board: selectedCourseBank.boardId, courseVariantId: selectedCourseBank.courseVariantId, scienceRoute: selectedCourseBank.scienceRoute, tier: selectedCourseBank.tier, trackId: selectedCourseBank.trackId })) : [];
  const allSubjectCards = [...(FLASHCARDS[subjectId] || []), ...CONTENT_BANK_FLASHCARDS.filter((item) => item.subjectId === subjectId), ...publicScopedCards];
  const scopedCourseCards = allSubjectCards.filter((card) => hasExplicitScope(card) && contentMatchesScope(card, courseIdentity));
  const generalCourseCards = allSubjectCards.filter((card) => !hasExplicitScope(card));
  const scopedTopicCards = scopedCourseCards.filter((card) => topicKey(card.topic).includes(topicKey(topic)) || topicKey(topic).includes(topicKey(card.topic)));
  const generalTopicCards = generalCourseCards.filter((card) => topicKey(card.topic).includes(topicKey(topic)) || topicKey(topic).includes(topicKey(card.topic)));
  const topicSeedCards = scopedTopicCards.length ? scopedTopicCards : selectedCourseBank ? [] : generalTopicCards;
  const seedCards = topicSeedCards.length ? topicSeedCards : selectedCourseBank ? [] : (scopedCourseCards.length ? scopedCourseCards : generalCourseCards);

  const selectedAiFocus = [...selectedSubtopics, aiFocus.trim()].filter(Boolean).join(', ');
  const suggestionScopeKey = `${studyContextKey}::${aiFocus.trim()}::${aiSourceMaterial}`;
  const aiGenerationScopeKey = `${suggestionScopeKey}::${selectedSubtopics.join('|')}`;
  const suggestionScopeKeyRef = useRef(suggestionScopeKey);
  const aiGenerationScopeKeyRef = useRef(aiGenerationScopeKey);
  suggestionScopeKeyRef.current = suggestionScopeKey;
  aiGenerationScopeKeyRef.current = aiGenerationScopeKey;
  const activeCards = generatedCards?.scopeKey === aiGenerationScopeKey ? generatedCards.items : seedCards;
  const deckKey = studyContextKey;
  const courseTopicProgressKey = studyContextKey;
  const recentlyReviewedCards = activeCards.filter((card) => Boolean(reviewed[`${deckKey}:${card.id}`]));
  const currentCard = activeCards[cardIndex];
  const publicScopedQuestions = selectedCourseBank ? selectedCourseBank.questions.map((question) => ({ ...question, subjectId: selectedCourseBank.subjectId, qualification: selectedCourseBank.qualification, board: selectedCourseBank.boardId, courseVariantId: selectedCourseBank.courseVariantId, scienceRoute: selectedCourseBank.scienceRoute, tier: selectedCourseBank.tier, trackId: selectedCourseBank.trackId })) : [];
  const allSubjectQuiz = [...(QUIZZES[subjectId] || []), ...CONTENT_BANK_QUESTIONS.filter((item) => item.subjectId === subjectId), ...publicScopedQuestions];
  const scopedCourseQuiz = allSubjectQuiz.filter((question) => hasExplicitScope(question) && contentMatchesScope(question, courseIdentity));
  const generalCourseQuiz = allSubjectQuiz.filter((question) => !hasExplicitScope(question));
  const scopedTopicQuiz = scopedCourseQuiz.filter((question) => topicKey(question.topic).includes(topicKey(topic)) || topicKey(topic).includes(topicKey(question.topic)));
  const generalTopicQuiz = generalCourseQuiz.filter((question) => topicKey(question.topic).includes(topicKey(topic)) || topicKey(topic).includes(topicKey(question.topic)));
  const topicSeedQuiz = scopedTopicQuiz.length ? scopedTopicQuiz : generalTopicQuiz;
  const courseSeedQuiz = scopedCourseQuiz.length ? scopedCourseQuiz : generalCourseQuiz;
  const activeQuiz = quizItems?.scopeKey === aiGenerationScopeKey ? quizItems.items : (topicSeedQuiz.length ? topicSeedQuiz : selectedCourseBank ? [] : courseSeedQuiz);
  const currentQuestion = activeQuiz[quizIndex];
  const activeMockExam = mockExam?.scopeKey === aiGenerationScopeKey ? mockExam : null;
  const mockExamTotalMarks = activeMockExam?.questions.reduce((total, question) => total + question.marks, 0) || 0;
  const mockExamAwardedMarks = activeMockExam?.results?.reduce((total, result) => total + result.marksAwarded, 0) || 0;
  const mockExamAnswered = activeMockExam?.answers.filter((answer) => Boolean(answer.trim())).length || 0;
  const generationContext = () => ({ level: qualification, subject: selectedSubject.title, board: selectedBoard.name, courseVariantId: courseIdentity.courseVariantId, scienceRoute: courseIdentity.scienceRoute, tier: courseIdentity.tier, trackId: courseIdentity.trackId, track, topic, focus: selectedAiFocus, sourceMaterial: aiSourceMaterial, calculatorMode: mockCalculatorMode });
  const selectedMockPlan = getMockPaperProfile(generationContext());
  const selectedMockPlanTarget = selectedMockPlan.suggestedMarks;
  const availableVariantPacks = [...new Map(coursePacks.map((pack) => [pack.courseVariantId, pack])).values()];
  const availableRoutes = [...new Set(coursePacks.filter((pack) => pack.courseVariantId === courseVariantId).map((pack) => pack.scienceRoute).filter(Boolean))];
  const availableTiers = [...new Set(coursePacks.filter((pack) => pack.courseVariantId === courseVariantId && pack.scienceRoute === scienceRoute).map((pack) => pack.tier).filter(Boolean))];
  const getTopicInventory = (requestedTopic: string) => {
    const matches = (item: { topic: string }) => topicKey(item.topic).includes(topicKey(requestedTopic)) || topicKey(requestedTopic).includes(topicKey(item.topic));
    const scopedCardsForTopic = scopedCourseCards.filter(matches);
    const scopedQuestionsForTopic = scopedCourseQuiz.filter(matches);
    const cards = scopedCardsForTopic.length ? scopedCardsForTopic : selectedCourseBank ? [] : generalCourseCards.filter(matches);
    const questions = scopedQuestionsForTopic.length ? scopedQuestionsForTopic : selectedCourseBank ? [] : generalCourseQuiz.filter(matches);
    const subtopics = new Map<string, { cards: number; questions: number }>();
    for (const card of cards) {
      if (!hasExplicitScope(card) || !card.tag) continue;
      const label = card.tag.replace(/^(Foundation|Higher) · /, '');
      const item = subtopics.get(label) || { cards: 0, questions: 0 };
      item.cards += 1; subtopics.set(label, item);
    }
    for (const question of questions) {
      if (!hasExplicitScope(question)) continue;
      const label = questionSubtopic(question);
      const item = subtopics.get(label) || { cards: 0, questions: 0 };
      item.questions += 1; subtopics.set(label, item);
    }
    return { cards: cards.length, questions: questions.length, subtopics: [...subtopics].map(([name, counts]) => ({ name, ...counts })) };
  };

  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 3400);
  };
  const go = (next: Tab) => {
    setTab(next);
    setNavOpen(false);
    location.hash = `/${next}`;
  };
  const openSubject = (item: Subject) => {
    setLegacySelectionPending(false);
    setSubjectId(item.id);
    setTopic(item.topics[0] || 'Overview');
    setCourseTab('overview');
    setCardIndex(0);
    setFlipped(false);
    setGeneratedCards(null);
    setQuizItems(null);
    setAiOutput(null);
    go('course');
  };
  const updateProgress = (patch: Partial<ProgressState>) => {
    setProgress((previous) => ({ ...previous, ...patch, lastStudied: new Date().toISOString() }));
  };
  const openSavedCourse = (course: SavedCourse) => {
    setQualification(course.qualification as QualificationId);
    setBoardId(course.boardId);
    setSubjectId(course.subjectId);
    setCourseVariantId(course.courseVariantId || '');
    setScienceRoute(course.legacyIdentity ? '' : course.scienceRoute || '');
    setTier(course.legacyIdentity ? '' : course.tier || '');
    setLegacySelectionPending(Boolean(course.legacyIdentity));
    setTopic(course.topic);
    setCourseTab('overview');
    setNavOpen(false);
    setTab('course');
    location.hash = '/course';
  };
  const toggleCurrentCourseBookmark = () => {
    setProgress((previous) => {
      const key = courseProgressKey(courseIdentity);
      const existing = previous.savedCourses.find((course) => course.key === key);
      const bookmarked = !existing?.bookmarked;
      const savedCourse: SavedCourse = existing || { key, subjectId, qualification, boardId, courseVariantId: courseIdentity.courseVariantId, scienceRoute: courseIdentity.scienceRoute, tier: courseIdentity.tier, trackId: courseIdentity.trackId, track, legacyIdentity: false, topic, lastOpenedAt: new Date().toISOString() };
      return { ...previous, savedCourses: [ { ...savedCourse, bookmarked }, ...previous.savedCourses.filter((course) => course.key !== key) ] };
    });
    notify(currentSavedCourse?.bookmarked ? 'Course removed from bookmarks.' : 'Course added to bookmarks.');
  };

  useEffect(() => {
    const onHashChange = () => {
      const next = location.hash.replace('#/', '') as Tab;
      if (['home', 'explore', 'course', 'flashcards', 'quiz', 'mocks', 'coursework', 'ai', 'account'].includes(next)) setTab(next);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#17161c' : '#f5f3ed');
    try { localStorage.setItem('tmp-study:theme:v1', theme); } catch { /* Keep the selected theme for this session. */ }
  }, [theme]);

  useEffect(() => {
    const client = getSupabase();
    if (!client) { setUser(null); setAuthStateReady(true); return; }
    setAuthStateReady(false);
    client.auth.getUser().then(({ data }) => { setUser(data.user); setAuthStateReady(true); }).catch(() => setAuthStateReady(true));
    const { data } = client.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
      setAuthStateReady(true);
    });
    return () => data.subscription.unsubscribe();
  }, [authTick]);

  useEffect(() => {
    const ownerId = user?.id || null;
    const ownerKey = ownerId || 'guest';
    let alive = true;
    setLoadedProgressOwner('pending');
    setProgress(readLocalProgress(ownerId));
    if (!ownerId) {
      setLoadedProgressOwner(ownerKey);
      return () => { alive = false; };
    }
    fetchCloudProgress(ownerId).then((cloud) => {
      if (!alive) return;
      if (cloud) setProgress(cloud);
      setLoadedProgressOwner(ownerKey);
    }).catch(() => {
      if (!alive) return;
      notify('Your account is connected. Run the secure progress-table SQL in Account settings to sync across devices.');
      setLoadedProgressOwner(ownerKey);
    });
    return () => { alive = false; };
  }, [user?.id]);

  useEffect(() => {
    const ownerKey = user?.id || 'guest';
    if (loadedProgressOwner !== ownerKey) return;
    writeLocalProgress(progress, user?.id || null);
  }, [progress, user?.id, loadedProgressOwner]);

  useEffect(() => {
    let alive = true;
    setCourseBank(null);
    setCourseBankLoading(true);
    loadCourseBank(courseIdentity).then((loaded) => {
      if (!alive) return;
      setCourseBank(loaded);
      setCourseBankLoading(false);
    });
    return () => { alive = false; };
  }, [qualification, boardId, subjectId, courseVariantId, scienceRoute, tier, courseIdentity.trackId]);

  useEffect(() => {
    if (selectedCoursePack?.topics.length && !selectedCoursePack.topics.includes(topic)) setTopic(selectedCoursePack.topics[0]);
  }, [selectedCoursePack, topic]);

  useEffect(() => {
    const ownerId = user?.id;
    if (!ownerId || loadedProgressOwner !== ownerId) return;
    const timer = window.setTimeout(() => {
      pushCloudProgress(progress, ownerId).catch(() => undefined);
    }, 800);
    return () => window.clearTimeout(timer);
  }, [progress, user?.id, loadedProgressOwner]);

  useEffect(() => {
    if (loadedProgressOwner === 'pending' || !selectedCoursePack) return;
    const key = courseProgressKey(courseIdentity);
    setProgress((previous) => {
      const existing = previous.savedCourses.find((course) => course.key === key);
      if (previous.lastCourseKey === key && existing?.topic === topic) return previous;
      const savedCourse: SavedCourse = { key, bookmarked: existing?.bookmarked || false, subjectId, qualification, boardId, courseVariantId: courseIdentity.courseVariantId, scienceRoute: courseIdentity.scienceRoute, tier: courseIdentity.tier, trackId: courseIdentity.trackId, track, legacyIdentity: false, topic, lastOpenedAt: new Date().toISOString() };
      return { ...previous, savedCourses: [savedCourse, ...previous.savedCourses.filter((course) => course.key !== key)], lastCourseKey: key };
    });
  }, [qualification, boardId, subjectId, courseVariantId, scienceRoute, tier, courseIdentity.trackId, topic, loadedProgressOwner]);

  useEffect(() => {
    if (!coursePacks.length) {
      if (courseVariantId || scienceRoute || tier) { setCourseVariantId(''); setScienceRoute(''); setTier(''); }
      return;
    }
    if (selectedCoursePack || legacySelectionPending) return;
    const sameVariant = coursePacks.filter((pack) => pack.courseVariantId === courseVariantId);
    const candidate = sameVariant.find((pack) => pack.scienceRoute === scienceRoute && pack.tier === tier)
      || sameVariant.find((pack) => pack.scienceRoute === scienceRoute)
      || coursePacks[0];
    setCourseVariantId(candidate.courseVariantId);
    setScienceRoute(candidate.scienceRoute);
    setTier(candidate.tier);
  }, [coursePacks, selectedCoursePack, courseVariantId, scienceRoute, tier, legacySelectionPending]);

  useEffect(() => {
    aiRequestSequence.current += 1;
    setAiBusy(false);
    setGeneratedCards(null);
    setQuizItems(null);
    setCardIndex(0);
    setFlipped(false);
    setQuizIndex(0);
    setQuizChoice(null);
    setQuizDone(false);
    setQuizScore(0);
    setMockExam(null);
    setSuggestedSubtopics(null);
    setSelectedSubtopics([]);
    setAiFocus('');
    setAiSourceMaterial('');
    setAiOutput(null);
  }, [qualification, boardId, courseVariantId, scienceRoute, tier, subjectId, topic]);

  useEffect(() => {
    aiRequestSequence.current += 1;
    setAiBusy(false);
    setGeneratedCards(null); setQuizItems(null); setMockExam(null);
    setCardIndex(0); setFlipped(false); setQuizIndex(0); setQuizChoice(null); setQuizDone(false); setQuizScore(0);
  }, [aiGenerationScopeKey]);

  useEffect(() => {
    if (!currentCard) return;
    const onKey = (event: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((event.target as HTMLElement)?.tagName || '')) return;
      if (event.code === 'Space') { event.preventDefault(); setFlipped((value) => !value); }
      if (event.key === 'ArrowRight') nextCard();
      if (event.key === 'ArrowLeft') previousCard();
      if (event.key.toLowerCase() === 'a' && flipped) reviewCard('again');
      if (event.key.toLowerCase() === 'g' && flipped) reviewCard('good');
      if (event.key.toLowerCase() === 'e' && flipped) reviewCard('easy');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [currentCard, cardIndex, flipped, activeCards.length]);

  function reviewCard(rating: 'again' | 'good' | 'easy') {
    if (!currentCard) return;
    const id = `${deckKey}:${currentCard.id}`;
    setReviewed((value) => ({ ...value, [id]: rating }));
    updateProgress({ cardsReviewed: progress.cardsReviewed + 1, reviews: { ...progress.reviews, [id]: rating } });
    setFlipped(false);
    if (cardIndex < activeCards.length - 1) setCardIndex((value) => value + 1);
    else notify('Deck complete — nice work. You can restart or generate another set.');
  }
  function nextCard() { setFlipped(false); setCardIndex((value) => Math.min(value + 1, Math.max(0, activeCards.length - 1))); }
  function previousCard() { setFlipped(false); setCardIndex((value) => Math.max(0, value - 1)); }
  function startQuiz(items?: Question[], scopeKey = aiGenerationScopeKey) {
    const questions = items || (topicSeedQuiz.length ? topicSeedQuiz : selectedCourseBank ? [] : courseSeedQuiz);
    setQuizItems({ scopeKey, items: questions });
    setQuizIndex(0); setQuizChoice(null); setQuizDone(false); setQuizScore(0);
  }
  function advanceQuiz() {
    if (!currentQuestion || quizChoice === null) return;
    const correct = quizChoice === currentQuestion.answerIndex;
    const nextScore = quizScore + (correct ? 1 : 0);
    const courseQuiz = progress.quizByCourse[courseTopicProgressKey] || { attempts: 0, correct: 0 };
    updateProgress({ quizAttempts: progress.quizAttempts + 1, quizCorrect: progress.quizCorrect + (correct ? 1 : 0), quizByCourse: { ...progress.quizByCourse, [courseTopicProgressKey]: { attempts: courseQuiz.attempts + 1, correct: courseQuiz.correct + (correct ? 1 : 0) } } });
    if (quizIndex + 1 >= activeQuiz.length) {
      setQuizScore(nextScore); setQuizDone(true); return;
    }
    setQuizScore(nextScore); setQuizIndex((value) => value + 1); setQuizChoice(null);
  }
  async function handleAuth() {
    setAuthBusy(true);
    try {
      const result = authMode === 'sign-in' ? await signIn(email.trim(), password) : await signUp(email.trim(), password);
      if (result.error) throw result.error;
      if (authMode === 'sign-up' && !result.data.session) notify('Check your inbox for a confirmation link, then come back to sign in.');
      else notify(authMode === 'sign-in' ? 'You’re signed in. Your private progress will sync.' : 'Account created.');
      setAuthTick((value) => value + 1);
    } catch (error) { notify(readableError(error)); }
    finally { setAuthBusy(false); }
  }
  async function handleSignOut() {
    try { await signOut(); setUser(null); setProgress(readLocalProgress(null)); notify('Signed out. This device’s guest progress stays on this device.'); }
    catch (error) { notify(readableError(error)); }
  }
  function saveDatabaseSettings() {
    try {
      saveSupabaseConfig({ url: configUrl, publishableKey: configKey });
      setAuthTick((value) => value + 1);
      notify('Supabase project connected in this browser.');
    } catch (error) { notify(readableError(error)); }
  }
  async function copySql() {
    try { await navigator.clipboard.writeText(SETUP_SQL); notify('Secure progress-table SQL copied.'); }
    catch { notify('Copy was blocked by the browser. Select and copy the SQL shown below.'); setShowSql(true); }
  }
  async function generateCards() {
    const requestScopeKey = aiGenerationScopeKey;
    const requestId = ++aiRequestSequence.current;
    setAiBusy(true);
    try {
      const cards = await createPracticeCards({ ...generationContext(), count: 16 });
      if (requestId !== aiRequestSequence.current || requestScopeKey !== aiGenerationScopeKeyRef.current) return;
      setGeneratedCards({ scopeKey: requestScopeKey, items: cards.map((card, index) => ({ ...card, id: `ai-${Date.now()}-${index}`, topic: card.topic || topic, tag: 'AI-generated · 16 cards' })) });
      setCardIndex(0); setFlipped(false); notify('Your 16-card AI deck is ready. Check it against your course specification.');
    } catch (error) { if (requestId === aiRequestSequence.current && requestScopeKey === aiGenerationScopeKeyRef.current) notify(readableError(error)); }
    finally { if (requestId === aiRequestSequence.current) setAiBusy(false); }
  }
  async function generateQuiz() {
    const requestScopeKey = aiGenerationScopeKey;
    const requestId = ++aiRequestSequence.current;
    setAiBusy(true);
    try {
      const questions = await createPracticeQuiz({ ...generationContext(), count: 10 });
      if (requestId !== aiRequestSequence.current || requestScopeKey !== aiGenerationScopeKeyRef.current) return;
      const converted = questions.map((question, index) => ({ ...question, id: `aiq-${Date.now()}-${index}`, topic: question.topic || topic }));
      startQuiz(converted, requestScopeKey); notify('An original AI quiz is ready. Check generated answers before relying on them.');
    } catch (error) { if (requestId === aiRequestSequence.current && requestScopeKey === aiGenerationScopeKeyRef.current) notify(readableError(error)); }
    finally { if (requestId === aiRequestSequence.current) setAiBusy(false); }
  }
  async function generateReviewedQuiz(reviewCards: Flashcard[]) {
    const requestScopeKey = aiGenerationScopeKey;
    const requestId = ++aiRequestSequence.current;
    setAiBusy(true);
    try {
      const questions = await createPracticeQuiz({ ...generationContext(), count: 10, reviewedCards: reviewCards.map(({ front, back }) => ({ front, back })) });
      if (requestId !== aiRequestSequence.current || requestScopeKey !== aiGenerationScopeKeyRef.current) return;
      const converted = questions.map((question, index) => ({ ...question, id: `reviewq-${Date.now()}-${index}`, topic: question.topic || topic }));
      startQuiz(converted, requestScopeKey); go('quiz');
      notify('A ten-question quiz based on the flashcards you reviewed is ready.');
    } catch (error) { if (requestId === aiRequestSequence.current && requestScopeKey === aiGenerationScopeKeyRef.current) notify(readableError(error)); }
    finally { if (requestId === aiRequestSequence.current) setAiBusy(false); }
  }
  async function generateMockExam() {
    const requestScopeKey = aiGenerationScopeKey;
    const requestId = ++aiRequestSequence.current;
    const coverageMode = mockCoverage;
    const selectedTopics = coverageMode === 'course' ? topics : [topic];
    const context = generationContext();
    if (coverageMode === 'course') context.topic = 'Whole course';
    setAiBusy(true);
    try {
      const paper = await createMockPaper(context, selectedTopics);
      if (requestId !== aiRequestSequence.current || requestScopeKey !== aiGenerationScopeKeyRef.current) return;
      setMockExam({ scopeKey: requestScopeKey, profileId: paper.profileId, paperVariantLabel: paper.paperVariantLabel, coverageMode, coveredTopics: selectedTopics, questions: paper.questions, answers: paper.questions.map(() => ''), instructions: paper.instructions, durationMinutes: paper.durationMinutes, submitted: false, marking: false, results: null });
      go('mocks');
      notify(`Your original ${paper.questions.reduce((total, question) => total + question.marks, 0)}-mark paper is ready with ${paper.questions.length} AI-selected questions. You may leave answers blank; unanswered questions can earn zero marks.`);
    } catch (error) { if (requestId === aiRequestSequence.current && requestScopeKey === aiGenerationScopeKeyRef.current) notify(readableError(error)); }
    finally { if (requestId === aiRequestSequence.current) setAiBusy(false); }
  }
  async function suggestSubtopics() {
    const requestScopeKey = suggestionScopeKey;
    const requestId = ++aiRequestSequence.current;
    setAiBusy(true);
    try {
      const items = await suggestPracticeSubtopics(generationContext());
      if (requestId !== aiRequestSequence.current || requestScopeKey !== suggestionScopeKeyRef.current) return;
      setSuggestedSubtopics({ scopeKey: requestScopeKey, items }); setSelectedSubtopics([]);
      if (!items.length) notify('No focus suggestions came back. Try entering a subtopic or learning objective yourself.');
    } catch (error) { if (requestId === aiRequestSequence.current && requestScopeKey === suggestionScopeKeyRef.current) notify(readableError(error)); }
    finally { if (requestId === aiRequestSequence.current) setAiBusy(false); }
  }
  async function submitMockExam() {
    const current = mockExam;
    if (!current || current.scopeKey !== aiGenerationScopeKey || current.submitted || current.marking) return;
    if (!current.answers.some((answer) => answer.trim())) {
      notify('No answers are entered here. If you answered on paper, use the separate mark scheme PDF; submit only answers typed in TMP Study.');
      return;
    }
    const requestId = ++aiRequestSequence.current;
    setMockExam({ ...current, marking: true });
    try {
      const markingContext = generationContext();
      if (current.coverageMode === 'course') markingContext.topic = 'Whole course';
      const results = await markMockPaper(markingContext, current.questions.map((question, index) => ({ ...question, response: current.answers[index] })));
      if (requestId !== aiRequestSequence.current || current.scopeKey !== aiGenerationScopeKeyRef.current) return;
      const marksAwarded = results.reduce((total, result) => total + result.marksAwarded, 0);
      const totalMarks = current.questions.reduce((total, question) => total + question.marks, 0);
      const fullyCorrect = results.reduce((total, result, index) => total + (result.marksAwarded === current.questions[index].marks ? 1 : 0), 0);
      const previous = progress.quizByCourse[courseTopicProgressKey] || { attempts: 0, correct: 0 };
      updateProgress({ quizAttempts: progress.quizAttempts + current.questions.length, quizCorrect: progress.quizCorrect + fullyCorrect, quizByCourse: { ...progress.quizByCourse, [courseTopicProgressKey]: { attempts: previous.attempts + current.questions.length, correct: previous.correct + fullyCorrect } } });
      setMockExam({ ...current, submitted: true, marking: false, results });
      notify(`Indicative AI marking complete: ${marksAwarded} out of ${totalMarks} marks.`);
    } catch (error) {
      if (requestId === aiRequestSequence.current && current.scopeKey === aiGenerationScopeKeyRef.current) {
        setMockExam({ ...current, marking: false });
        notify(readableError(error));
      }
    }
  }
  function printMockExport(kind: 'paper' | 'mark-scheme') {
    if (!activeMockExam) return;
    const source = document.querySelector<HTMLElement>(kind === 'paper' ? '.mock-print-paper' : '.mock-print-mark-scheme');
    if (!source) { notify('The selected print document could not be prepared. Please try again.'); return; }
    const printWindow = window.open('', '_blank');
    if (!printWindow) { notify('Your browser blocked the print window. Allow pop-ups for TMP Study, then try again.'); return; }
    const title = kind === 'paper'
      ? `TMP Study Mock Exam - ${selectedSubject.title} - ${activeMockExam.coverageMode === 'course' ? 'Whole course' : topic}`
      : `TMP Study Mark Scheme - ${selectedSubject.title} - ${activeMockExam.coverageMode === 'course' ? 'Whole course' : topic}`;
    const stylesheets = [...document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')]
      .map((link) => `<link rel="stylesheet" href="${link.href}">`).join('');
    printWindow.document.open();
    printWindow.document.write(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char] || char)}</title>${stylesheets}<style>html,body{margin:0!important;min-width:0!important;background:#fff!important}.mock-print-document{display:block!important;width:100%!important;max-width:none!important;margin:0!important;padding:0!important;box-shadow:none!important}@media screen{body{padding:20px!important}.mock-print-document{max-width:190mm!important;margin:0 auto!important}}</style></head><body data-mock-print="${kind}">${source.outerHTML}<script>window.addEventListener('afterprint',()=>window.close(),{once:true});window.addEventListener('load',()=>window.requestAnimationFrame(()=>window.print()),{once:true});<\/script></body></html>`);
    printWindow.document.close();
  }
  async function copyAssistantResponse() {
    if (!aiOutput || aiOutput.scopeKey !== studyContextKey) return;
    try { await navigator.clipboard.writeText(aiOutput.text); notify('Study response copied.'); }
    catch { notify('Copy was blocked by the browser. Select the response text to copy it.'); }
  }
  async function askAssistant(text?: string): Promise<boolean> {
    const requestScopeKey = studyContextKey;
    const requestId = ++aiRequestSequence.current;
    const actualQuestion = (text || aiQuestion).trim();
    if (!actualQuestion) { notify('Write a question or pick a prompt to get started.'); return false; }
    setAiBusy(true); setAiOutput(null);
    const prompt = `You are TMP Study’s supportive exam revision tutor. Answer the learner's actual question first. Use a short descriptive heading, concise paragraphs, numbered steps for procedures, a worked example when useful, and a small retrieval check with the answer separated below it. Prefer readable Markdown; do not produce one dense wall of text. Explain clearly and encourage active recall. Do not invent an exam-board rule or claim that you can see a live specification. Context: qualification ${qualification}; subject ${selectedSubject.title}; exam board ${selectedBoard.name}; course variant ${courseIdentity.courseVariantId || 'not specified'}; science route ${courseIdentity.scienceRoute || 'not applicable'}; tier ${courseIdentity.tier || 'not applicable'}; track ID ${courseIdentity.trackId}; topic ${topic}. Treat the current context as authoritative; never carry a previous subject, board, route, tier, course variant, or topic into this answer. Learner question: ${actualQuestion}. If board-specific details matter, say what to check in the official specification. Clearly distinguish established subject facts from any uncertainty. Keep the response structured and useful for a learner.`;
    try {
      const response = await askPuter(prompt);
      if (requestId !== aiRequestSequence.current || requestScopeKey !== studyContextKeyRef.current) return false;
      setAiOutput({ scopeKey: requestScopeKey, text: response }); setAiQuestion(actualQuestion);
      return true;
    } catch (error) {
      if (requestId !== aiRequestSequence.current || requestScopeKey !== studyContextKeyRef.current) return false;
      setAiOutput({ scopeKey: requestScopeKey, text: `Puter AI could not complete that request. ${readableError(error)}` });
      return true;
    } finally { if (requestId === aiRequestSequence.current) setAiBusy(false); }
  }
  const progressPercent = progress.quizAttempts ? Math.round((progress.quizCorrect / progress.quizAttempts) * 100) : 0;
  const currentSavedCourseKey = courseProgressKey(courseIdentity);
  const currentSavedCourse = progress.savedCourses.find((course) => course.key === currentSavedCourseKey);
  const bookmarkedCourses = progress.savedCourses.filter((course) => course.bookmarked);
  const progressBySubject = [...new Map(progress.savedCourses.map((course) => [`${course.qualification}:${course.subjectId}`, { qualification: course.qualification, subjectId: course.subjectId }])).values()].map((group) => {
    const subjectCourses = progress.savedCourses.filter((course) => course.qualification === group.qualification && course.subjectId === group.subjectId);
    const prefixes = subjectCourses.flatMap((course) => [`${courseProgressKey(course)}:`, ...(course.legacyIdentity ? [`${course.qualification}:${course.boardId}:${course.track}:${course.subjectId}:`] : [])]);
    const reviewedCards = new Set(Object.keys(progress.reviews).filter((key) => prefixes.some((prefix) => key.startsWith(prefix))));
    const quizRows = Object.entries(progress.quizByCourse).filter(([key]) => prefixes.some((prefix) => key.startsWith(prefix))).map(([, value]) => value);
    const attempts = quizRows.reduce((sum, row) => sum + row.attempts, 0);
    const correct = quizRows.reduce((sum, row) => sum + row.correct, 0);
    const lessons = new Set(progress.completedLessons.filter((key) => prefixes.some((prefix) => key.startsWith(prefix))));
    const subject = SUBJECTS.find((item) => item.id === group.subjectId);
    return { key: `${group.qualification}:${group.subjectId}`, title: subject?.title || group.subjectId, glyph: subject?.glyph || '•', qualification: group.qualification, cards: reviewedCards.size, attempts, correct, lessons: lessons.size, updatedAt: subjectCourses[0]?.lastOpenedAt || '' };
  }).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const storedDeckCompletion = Math.min(activeCards.length, Object.keys(progress.reviews).filter((key) => key.startsWith(`${deckKey}:`)).length);
  const topics = selectedCoursePack?.topics.length ? selectedCoursePack.topics : [];
  const lessonSubjectId = selectedSubject.id === 'mathematics' ? 'maths' : selectedSubject.id;
  const lessonKey = `${lessonSubjectId}-${topic.toLowerCase().includes('algebra') ? 'algebra' : topic.toLowerCase().includes('cell') ? 'cells' : topic.toLowerCase().includes('bond') ? 'bonding' : topic.toLowerCase().includes('energy') ? 'energy' : topic.toLowerCase().includes('algorithm') ? 'algorithms' : 'general'}`;
  const lessonProgressKey = `${studyContextKey}:${lessonKey}`;
  const lessonCompleted = progress.completedLessons.includes(lessonProgressKey);
  const lesson = LESSONS[lessonKey] || null;

  function selectContext() {
    return <div className="context-controls">
      <label><span>Qualification</span><select value={qualification} onChange={(event) => { setLegacySelectionPending(false); setQualification(event.target.value as QualificationId); }} aria-label="Qualification">{QUALIFICATIONS.map((item) => <option key={item.id} value={item.id}>{item.short}</option>)}</select></label>
      <label><span>Exam board</span><select value={boardId} onChange={(event) => { setLegacySelectionPending(false); setBoardId(event.target.value); }} aria-label="Exam board">{BOARDS.map((board) => <option key={board.id} value={board.id}>{board.name}</option>)}</select></label>
      {(availableVariantPacks.length > 1 || legacySelectionPending) && <label><span>Course variant</span><select value={courseVariantId} onChange={(event) => {
        const nextPacks = coursePacks.filter((pack) => pack.courseVariantId === event.target.value);
        const next = nextPacks.find((pack) => pack.scienceRoute === scienceRoute && pack.tier === tier) || nextPacks[0];
        setLegacySelectionPending(false);
        setCourseVariantId(event.target.value);
        if (next) { setScienceRoute(next.scienceRoute); setTier(next.tier); }
      }} aria-label="Course variant">{availableVariantPacks.map((pack) => <option key={pack.courseVariantId} value={pack.courseVariantId}>{pack.courseCodes[0] || pack.courseVariantId}</option>)}</select></label>}
      {availableRoutes.length > 0 && <label><span>Science route</span><select value={scienceRoute} onChange={(event) => {
        const next = coursePacks.find((pack) => pack.courseVariantId === courseVariantId && pack.scienceRoute === event.target.value && pack.tier === tier)
          || coursePacks.find((pack) => pack.courseVariantId === courseVariantId && pack.scienceRoute === event.target.value);
        setScienceRoute(event.target.value);
        if (next) setTier(next.tier);
      }} aria-label="Science route">{availableRoutes.map((route) => <option key={route} value={route}>{route}</option>)}</select></label>}
      {availableTiers.length > 0 && <label><span>Tier</span><select value={tier} onChange={(event) => setTier(event.target.value)} aria-label="Course tier">{availableTiers.map((value) => <option key={value} value={value}>{value}</option>)}</select></label>}
    </div>;
  }
  function generationControls() {
    const suggestions = suggestedSubtopics?.scopeKey === suggestionScopeKey ? suggestedSubtopics.items : [];
    return <section className="ai-focus-panel panel">{!selectedCoursePack && <p className="course-honesty" role="status">No verified course-map entry matches this qualification, board and subject. AI generation is disabled until you choose an audited course; Cambridge remains excluded pending syllabus mapping.</p>}<div className="panel-top"><div><span className="eyebrow">CHOOSE WHAT TO STUDY</span><small className="library-caption">The course topic list is the audited course roster. Add a subtopic or your own notes to focus AI practice.</small></div><button className="button button-lilac" onClick={suggestSubtopics} disabled={aiBusy || !selectedCoursePack}><Sparkles size={15} /> {aiBusy ? 'Finding focus areas…' : 'Suggest subtopics'}</button></div>
      {suggestions.length > 0 && <div className="ai-subtopic-options"><span className="eyebrow">AI SUGGESTIONS · CHECK AGAINST YOUR SPECIFICATION</span>{suggestions.map((item) => <label key={item}><input type="checkbox" checked={selectedSubtopics.includes(item)} onChange={(event) => setSelectedSubtopics((previous) => event.target.checked ? [...previous, item] : previous.filter((value) => value !== item))} />{item}</label>)}</div>}
      <label className="form-label">Your subtopic or learning points<input value={aiFocus} onChange={(event) => setAiFocus(event.target.value)} placeholder="For example: diffusion, osmosis and active transport" maxLength={300} /></label>
      <label className="form-label">Add notes or material for AI (optional)<textarea value={aiSourceMaterial} onChange={(event) => setAiSourceMaterial(event.target.value)} placeholder="Paste your own notes, class handout extracts you are allowed to use, or key facts to practise…" rows={4} maxLength={5000} /></label>
      <p className="fine-print">AI features are processed through Puter and need an internet connection and a signed-in Puter account. Puter controls model availability and account limits, and long requests may be limited by the provider. AI focus suggestions are not an official or complete subtopic map. Optional notes are sent with your request to Puter; check generated content against the official course source.</p>
    </section>;
  }
  function boardResourceButtons() {
    return <div className="resource-link-row"><a className="resource-button" href={selectedBoard.specUrl} target="_blank" rel="noreferrer"><BookOpen size={16} /> Specification <ArrowUpRight size={14} /></a><a className="resource-button" href={selectedBoard.papersUrl} target="_blank" rel="noreferrer"><FileQuestion size={16} /> Past papers <ArrowUpRight size={14} /></a></div>;
  }
  function CourseContext() {
    return <div className="course-context"><div className="course-context-inner"><span className="kicker">YOUR COURSE</span><strong>{selectedSubject.title}</strong><div>{qualification} <span>·</span> {selectedBoard.name}</div>{selectedCoursePack?.courseCodes[0] && <small>{selectedCoursePack.courseCodes[0]}</small>}{scienceRoute && <em>{scienceRoute}</em>}{tier && <em>{tier} tier</em>}</div></div>;
  }
  function SubjectCard({ item }: { item: Subject }) {
    return <button className="subject-card" onClick={() => openSubject(item)}>
      <span className="subject-card-glyph">{item.glyph}</span><span className="subject-card-meta">{item.group}</span>
      <strong>{item.title}</strong><p>{item.intro}</p><span className="subject-card-bottom">Open course <ArrowUpRight size={15} /></span>
    </button>;
  }

  return <div className="app-shell">
    <aside className={`sidebar ${navOpen ? 'sidebar-open' : ''}`}>
      <button className="brand-lockup" onClick={() => go('home')} aria-label="TMP Study home"><TMPMark /><span><b>TMP</b><small>STUDY</small></span></button>
      <div className="sidebar-label">YOUR DESK</div>
      <nav className="side-nav" aria-label="Main navigation">
        {(['home', 'explore', 'flashcards', 'quiz', 'mocks', 'coursework', 'ai'] as Tab[]).map((item) => <button key={item} className={`nav-item ${tab === item || (item === 'explore' && tab === 'course') ? 'active' : ''}`} onClick={() => go(item)}><NavIcon tab={item} /><span>{TAB_LABELS[item]}</span>{item === 'ai' && <span className="nav-spark">NEW</span>}</button>)}
      </nav>
      <div className="sidebar-course-label"><span>MY COURSE</span><button aria-label="Explore all courses" onClick={() => go('explore')}><ArrowUpRight size={14} /></button></div>
      <button className={`course-mini ${tab === 'course' ? 'selected' : ''}`} onClick={() => go('course')}><span className="course-mini-icon">{selectedSubject.glyph}</span><span><strong>{selectedSubject.title}</strong><small>{qualification} · {selectedBoard.name}{selectedCoursePack?.courseCodes[0] ? ` · ${selectedCoursePack.courseCodes[0]}` : ''}{scienceRoute ? ` · ${scienceRoute}` : ''}{tier ? ` · ${tier}` : ''}</small></span><ChevronDown size={15} /></button>
      <div className="sidebar-spacer" />
      <div className="free-note"><span className="free-dot" /><div><strong>Always free</strong><small>No paywalls. Ever.</small></div></div>
      <button className={`nav-item account-nav ${tab === 'account' ? 'active' : ''}`} onClick={() => go('account')}><NavIcon tab="account" /><span>{user ? (user.email || 'Your account') : 'Account & settings'}</span><span className={`account-dot ${user ? 'signed-in' : ''}`} /></button>
      <a className="support-link" href="mailto:support@tmp-inc.uk">Need a hand? <b>support@tmp-inc.uk</b></a>
    </aside>

    <main className="main-area">
      <header className="topbar">
        <button className="mobile-menu" onClick={() => setNavOpen((value) => !value)} aria-label="Open navigation">{navOpen ? <X /> : <Menu />}</button>
        <div className="breadcrumbs"><span>TMP Study</span><span className="crumb-sep">/</span><b>{TAB_LABELS[tab]}</b></div>
        <div className="topbar-actions"><button className="theme-toggle" type="button" onClick={() => setTheme((value) => value === 'dark' ? 'light' : 'dark')} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>{theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}<span>{theme === 'dark' ? 'Light' : 'Dark'} mode</span></button><span className="term-pill"><span /> Open learning</span><button className="avatar-button" onClick={() => go('account')} aria-label="Open account">{user?.email?.slice(0, 1).toUpperCase() || 'S'}</button></div>
      </header>

      <div className="page-wrap">
        {tab === 'home' && <>
          <section className="welcome-row"><div><div className="eyebrow">YOUR REVISION SPACE <span className="eyebrow-line" /></div><h1>{timeGreeting()},<br /><em>let’s make it count.</em></h1><p>A little focused practice beats a long, stressful cram. Pick up where you left off.</p></div><div className="welcome-stamp"><span>TAKE A</span><b>BREATH.</b><i>YOU’VE GOT THIS.</i><span className="stamp-star">✳</span></div></section>
          <section className="continue-card"><div className="continue-art"><span className="art-ring art-ring-one" /><span className="art-ring art-ring-two" /><span className="art-subject">{selectedSubject.glyph}</span><span className="art-index">01 / 05</span></div><div className="continue-content"><div className="eyebrow light">PICK UP WHERE YOU LEFT OFF <span className="mini-dot" /></div><h2>{selectedSubject.title}<br /><span>{topic}</span></h2><p>{qualification} <span>·</span> {selectedBoard.name}{track !== 'Standard' ? ` · ${track}` : ''}</p><button className="button button-lilac" onClick={() => go('course')}>Continue learning <ArrowRight size={16} /></button></div><div className="continue-side"><span>THIS DEVICE</span><strong>{progress.cardsReviewed + progress.quizAttempts}</strong><small>practice moments</small><div className="continue-progress"><i style={{ width: `${Math.min(100, progressPercent)}%` }} /></div><small>{progressPercent ? `${progressPercent}% quiz accuracy` : 'Your first session starts here'}</small></div></section>
          <section className="section-heading"><div><span className="eyebrow">A GOOD PLACE TO START</span><h2>Choose your next move</h2></div><button className="text-button" onClick={() => go('explore')}>Browse every course <ArrowRight size={15} /></button></section>
          <section className="action-grid">
            <button className="action-card lilac-card" onClick={() => go('flashcards')}><span className="action-icon"><Layers3 /></span><span className="action-count">01</span><strong>Flip into focus</strong><p>One card, one question, one small win.</p><span className="action-cta">Open flashcards <ArrowRight size={15} /></span></button>
            <button className="action-card butter-card" onClick={() => go('quiz')}><span className="action-icon"><FileQuestion /></span><span className="action-count">02</span><strong>Check what stuck</strong><p>Quick quizzes, then feedback that helps.</p><span className="action-cta">Take a quiz <ArrowRight size={15} /></span></button>
            <button className="action-card mint-card" onClick={() => go('ai')}><span className="action-icon"><Sparkles /></span><span className="action-count">03</span><strong>Ask a better question</strong><p>Get a fresh explanation from your study assistant.</p><span className="action-cta">Talk it through <ArrowRight size={15} /></span></button>
          </section>
          <section className="panel saved-courses-panel"><div className="panel-top"><div><span className="eyebrow">YOUR COURSE LIBRARY</span><small className="library-caption">Courses save automatically; bookmarks stay easy to find.</small></div><button className={`bookmark-course-button ${currentSavedCourse?.bookmarked ? 'is-bookmarked' : ''}`} onClick={toggleCurrentCourseBookmark} aria-pressed={Boolean(currentSavedCourse?.bookmarked)}><Star size={14} fill={currentSavedCourse?.bookmarked ? 'currentColor' : 'none'} />{currentSavedCourse?.bookmarked ? 'Bookmarked' : 'Bookmark current course'}</button></div>{bookmarkedCourses.length > 0 && <div className="bookmarked-course-list"><span className="eyebrow"><Star size={12} fill="currentColor" /> BOOKMARKED</span>{bookmarkedCourses.map((course) => { const subject = SUBJECTS.find((item) => item.id === course.subjectId); const board = BOARDS.find((item) => item.id === course.boardId); return <button key={course.key} onClick={() => openSavedCourse(course)}><strong>{subject?.title || course.subjectId}</strong><small>{course.qualification} · {board?.name || course.boardId}{savedCourseContext(course) ? ` · ${savedCourseContext(course)}` : ''}</small></button>; })}</div>}<div className="saved-course-list">{progress.savedCourses.length ? progress.savedCourses.slice(0, showAllSavedCourses ? progress.savedCourses.length : 8).map((course) => { const subject = SUBJECTS.find((item) => item.id === course.subjectId); const board = BOARDS.find((item) => item.id === course.boardId); return <button className="saved-course-item" key={course.key} onClick={() => openSavedCourse(course)}><span className="saved-course-glyph">{subject?.glyph || '•'}</span><span><strong>{subject?.title || course.subjectId}</strong><small>{course.qualification} · {board?.name || course.boardId}{savedCourseContext(course) ? ` · ${savedCourseContext(course)}` : ''} · {course.topic}</small></span><ArrowRight size={15} /></button>; }) : <p className="saved-course-empty">Open a course and your qualification, board, track and last topic will be saved here.</p>}</div>{progress.savedCourses.length > 8 && <button className="text-button saved-courses-toggle" onClick={() => setShowAllSavedCourses((value) => !value)}>{showAllSavedCourses ? 'Show fewer courses' : `Show all ${progress.savedCourses.length} saved courses`} <ArrowRight size={14} /></button>}<p className="saved-course-note">Course choices and study progress save on this device. Sign in to sync with your configured Supabase progress table; cross-device sync depends on that table being set up.</p></section>
          <section className="panel subject-progress-panel"><div className="panel-top"><div><span className="eyebrow">PROGRESS BY SUBJECT</span><small className="library-caption">Your practice, lessons and quiz results across saved courses.</small></div><button className="text-button" onClick={() => go('account')}>Overall progress <ArrowRight size={14} /></button></div>{progressBySubject.length ? <div className="subject-progress-list">{progressBySubject.slice(0, 8).map((item) => <div className="subject-progress-row" key={item.key}><span className="saved-course-glyph">{item.glyph}</span><div className="subject-progress-main"><strong>{item.title}</strong><small>{item.qualification} · {item.cards} card reviews · {item.lessons} lessons</small></div><div className="subject-progress-metric"><b>{item.attempts ? `${Math.round(item.correct / item.attempts * 100)}%` : '—'}</b><small>{item.attempts ? `${item.attempts} quiz answers` : 'No quiz yet'}</small></div></div>)}</div> : <p className="saved-course-empty">Study a course to start building a subject-by-subject progress picture.</p>}</section>
          <section className="home-lower"><div className="panel study-plan-panel"><div className="panel-top"><span className="eyebrow">YOUR COURSE</span><button className="icon-button" onClick={() => go('explore')} aria-label="Change course"><ArrowUpRight size={16} /></button></div><h3>Study something<br />that matters.</h3><p>Choose your qualification and board first. Your route stays with each lesson and paper link.</p><div className="compact-context">{selectContext()}</div><button className="button button-dark" onClick={() => go('explore')}>Explore subjects <Compass size={16} /></button></div><div className="panel progress-panel"><div className="panel-top"><span className="eyebrow">YOUR RHYTHM</span><Flame size={18} className="flame-icon" /></div><div className="progress-big">{progress.cardsReviewed}<small>cards reviewed</small></div><div className="progress-divider" /><div className="progress-stats"><div><span>QUIZ ACCURACY</span><b>{progressPercent}%</b></div><div><span>LESSONS DONE</span><b>{progress.completedLessons.length}</b></div></div><button className="text-button" onClick={() => go('account')}>{user ? 'Synced to your account' : 'Study on this device'} <ArrowRight size={15} /></button></div></section>
          <p className="fine-print">Study content is designed to support your learning. Always check the current specification for your exact course. <a href="mailto:support@tmp-inc.uk">Contact support</a>.</p>
        </>}

        {tab === 'explore' && <>
          <section className="page-intro"><div className="eyebrow">FIND YOUR COURSE <span className="eyebrow-line" /></div><h1>One subject at<br /><em>a time.</em></h1><p>Pick the course that matches your exam. Qualification names and content vary across the UK—use your board’s specification to confirm.</p></section>
          <section className="filter-bar"><div className="search-box"><Search size={18} /><input value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search subjects, topics or pathways" aria-label="Search courses" /></div>{selectContext()}</section>
          {qualification === 'T-level' && <div className="pathway-callout"><div><span className="eyebrow">TECHNICAL ROUTE · ENGLAND</span><h3>Explore all current T Level subjects</h3><p>There are 20 listed subject routes. Availability and assessment differ; follow the official course pages.</p></div><a className="button button-dark" href="https://www.tlevels.gov.uk/students/subjects" target="_blank" rel="noreferrer">Official T Level directory <ArrowUpRight size={15} /></a><div className="t-level-chip-list">{T_LEVEL_SUBJECTS.map((item) => <span key={item}>{item}</span>)}</div></div>}
          {qualification === 'V-level' && <div className="pathway-callout vlevel-callout"><div><span className="eyebrow">UPCOMING PATHWAY</span><h3>V Levels are on the way</h3><p>{V_LEVEL_NOTE}</p></div><a className="button button-dark" href="https://www.gov.uk/government/news/first-v-levels-subjects-revealed-as-part-of-landmark-reforms" target="_blank" rel="noreferrer">Government update <ArrowUpRight size={15} /></a></div>}
          {qualification === 'C-level' && <div className="pathway-callout"><div><span className="eyebrow">CUSTOM COURSE LEVEL</span><h3>Make this route your own</h3><p>“C-level” can mean different things. Add your course, qualification code, awarding organisation and topic list in Coursework Studio.</p></div><button className="button button-dark" onClick={() => go('coursework')}>Set up a course <ArrowRight size={15} /></button></div>}
          <div className="catalogue-meta"><span><b>{visibleSubjects.length}</b> subjects in this pathway</span><span>{qualification === 'National 5' || qualification === 'Higher' || qualification === 'Advanced Higher' ? 'Scottish qualifications' : qualification.includes('Cambridge') ? 'Cambridge International route' : 'Browse by course'}</span></div>
          <section className="subject-grid">{visibleSubjects.map((item) => <SubjectCard item={item} key={item.id} />)}{visibleSubjects.length === 0 && <div className="empty-state"><CircleHelp /><h3>No exact match</h3><p>Try a shorter term, or choose another qualification route.</p><button className="button button-dark" onClick={() => setSearchTerm('')}>Clear search</button></div>}</section>
          <section className="board-directory"><div><span className="eyebrow">OFFICIAL RESOURCE STARTING POINTS</span><h2>Study the right specification.</h2><p>Choose your board to find official specifications and available past papers.</p></div><div className="board-link-list">{BOARDS.map((board) => <div className="board-link-item" key={board.id}><span className="board-monogram">{board.name === 'Pearson Edexcel' ? 'PE' : board.name.slice(0, 2).toUpperCase()}</span><div><strong>{board.name}</strong><small>{board.region}</small><p>{board.note}</p></div><a href={board.specUrl} target="_blank" rel="noreferrer" aria-label={`${board.name} specification resources`}><ArrowUpRight size={17} /></a></div>)}</div></section>
        </>}

        {tab === 'course' && <>
          <section className="course-head"><div><div className="eyebrow">COURSE ROOM <span className="eyebrow-line" /></div><h1>{selectedSubject.title}<br /><em>{qualification} revision.</em></h1><p>{selectedSubject.intro}</p></div><div className="course-head-mark"><span>{selectedSubject.glyph}</span><small>{selectedSubject.group.toUpperCase()}</small></div></section>
          <div className="course-meta-row">{legacySelectionPending && <p className="fine-print">This saved course predates variant-safe tracking. Select the exact course variant and any route/tier before continuing so older progress is not assigned to the wrong course.</p>}<div className="course-meta-tags"><span>{qualification}</span><span>{selectedBoard.name}</span>{track !== 'Standard' && <span>{track}</span>}</div><button className={`bookmark-course-button ${currentSavedCourse?.bookmarked ? 'is-bookmarked' : ''}`} onClick={toggleCurrentCourseBookmark} aria-pressed={Boolean(currentSavedCourse?.bookmarked)}><Star size={15} fill={currentSavedCourse?.bookmarked ? 'currentColor' : 'none'} />{currentSavedCourse?.bookmarked ? 'Bookmarked' : 'Bookmark course'}</button>{selectContext()}</div>
          <div className="course-tabs"><button className={courseTab === 'overview' ? 'active' : ''} onClick={() => setCourseTab('overview')}>Course map</button><button className={courseTab === 'lesson' ? 'active' : ''} onClick={() => setCourseTab('lesson')}>Smart lesson</button><button className={courseTab === 'resources' ? 'active' : ''} onClick={() => setCourseTab('resources')}>Board resources</button></div>
          <div className="course-direct-mock"><button className="button generation-button" onClick={() => go('mocks')} disabled={!selectedCoursePack}><FileQuestion size={16} /> Create a mock exam <ArrowRight size={14} /></button></div>
          {selectedCourseBank?.status === 'partial' && <p className="course-honesty" role="status">Partial revision bank: {selectedCourseBank.topics.length} of {selectedCoursePack?.topics.length || selectedCourseBank.topics.length} verified roster topics have cached material. All roster topics remain visible, including topics with zero built-in items.</p>}{!selectedCoursePack && <p className="course-honesty" role="status">There is no verified course-map entry for this qualification, board and subject combination. Select an available course from the audited roster; Cambridge remains excluded until topic mapping is verified.</p>}{!courseBankLoading && selectedCoursePack && !selectedCourseBank && <p className="course-honesty" role="status">No built-in cache bank is currently available for this exact course. The verified course topic map remains visible; use AI-generated practice as a supplemental, unverified study aid.</p>}
          {courseTab === 'overview' && <div className="course-layout"><section className="topic-panel"><div className="panel-top"><span className="eyebrow">COURSE MAP</span><span className="unit-count">{courseBankLoading ? 'Loading course bank…' : `${topics.length} topics`}</span></div><div className="topic-list">{topics.map((item, index) => <button key={item} className={`topic-row ${topic === item ? 'selected' : ''}`} onClick={() => { setTopic(item); setCourseTab('lesson'); }}><span className="topic-index">{String(index + 1).padStart(2, '0')}</span><span><strong>{item}</strong><small>{getTopicInventory(item).cards} flashcards · {getTopicInventory(item).questions} questions loaded</small>{getTopicInventory(item).subtopics.length > 0 && <small className="topic-subtopic-counts">Released-item labels (not a complete syllabus subtopic list): {getTopicInventory(item).subtopics.map((subtopic) => `${subtopic.name}: ${subtopic.cards} cards / ${subtopic.questions} questions`).join(' · ')}</small>}</span><ArrowRight size={16} /></button>)}</div><p className="course-honesty">Counts show only built-in material currently released. Course topic names follow the verified roster; item labels are not a verified or complete subtopic map. AI focus suggestions are not official syllabus mappings. AI-generated practice is supplemental and may be inaccurate, so check the current specification for your exact course. Cambridge remains excluded until its topic mappings are verified.</p></section><aside className="course-side"><div className="panel source-panel"><span className="eyebrow">YOUR EXAM BOARD</span><h3>{selectedBoard.name}</h3><p>{selectedBoard.note}</p>{boardResourceButtons()}</div><div className="panel quick-actions"><span className="eyebrow">PRACTISE THIS COURSE</span><button onClick={() => go('flashcards')}><LibraryBig size={17} /> Review flashcards <ArrowRight size={15} /></button><button onClick={() => { startQuiz(); go('quiz'); }}><FileQuestion size={17} /> Take a quick quiz <ArrowRight size={15} /></button><button onClick={() => go('coursework')}><Target size={17} /> Coursework & projects <ArrowRight size={15} /></button></div></aside></div>}
          {courseTab === 'lesson' && <section className="lesson-panel"><div className="lesson-main"><div className="eyebrow">LESSON STARTER <span className="lesson-ai-label">REVIEW THE SPECIFICATION</span></div><h2>{lesson?.title || topic}</h2><p className="lesson-summary">{lesson?.summary || `Use this topic page to build a clear explanation of ${topic.toLowerCase()} in ${selectedSubject.title}. Add the exact learning objective from your current ${selectedBoard.name} specification, then ask the study assistant to explain it step by step.`}</p><div className="lesson-step-list">{(lesson?.steps || ['Write the specific idea or process you need to learn.', 'Define key terms before using them in an explanation.', 'Use one worked example or piece of evidence.', 'Close the notes and retrieve the idea from memory.']).map((step, index) => <div key={step} className="lesson-step"><span>{String(index + 1).padStart(2, '0')}</span><p>{step}</p></div>)}</div><div className="lesson-check"><div><span className="eyebrow">QUICK CHECK</span><p>{lesson?.checkpoint || `In your own words, explain one important idea in ${topic.toLowerCase()}. What evidence or example supports it?`}</p></div><button className="button button-dark" onClick={() => { setAiQuestion(`Give me a hint for this checkpoint: ${lesson?.checkpoint || topic}`); go('ai'); }}>Get a hint <Sparkles size={15} /></button></div><p className="source-note">{lesson?.sourceNote || 'Course topic starter; enrich this page with your exact objective and verify board-specific detail.'}</p><button className={`button ${lessonCompleted ? 'button-lilac' : 'button-dark'} lesson-completion-button`} onClick={() => updateProgress({ completedLessons: lessonCompleted ? progress.completedLessons.filter((item) => item !== lessonProgressKey) : [...progress.completedLessons, lessonProgressKey] })}>{lessonCompleted ? <><CheckCircle2 size={16} /> Lesson completed</> : <>Mark lesson complete <Check size={15} /></>}</button></div><aside className="lesson-aside"><div className="lesson-aside-top"><Sparkles /><span>MAKE IT CLICK</span></div><h3>Need a different explanation?</h3><p>Ask Puter to explain this topic at your level. AI answers can be wrong, so check the course source.</p><button className="button button-lilac" onClick={() => { setAiQuestion(`Teach me ${topic} in ${selectedSubject.title}. Start with the core idea, one worked example, and three retrieval questions.`); go('ai'); }}>Explain with AI <ArrowRight size={15} /></button><div className="lesson-aside-divider" /><button className="text-button" onClick={() => go('flashcards')}>Try flashcards <ArrowRight size={15} /></button></aside></section>}
          {courseTab === 'resources' && <section className="resource-page"><div className="panel resource-main"><span className="eyebrow">OFFICIAL SOURCE</span><h2>Start with the specification.</h2><p>{selectedBoard.note} Match the subject name, qualification code, tier and teaching cohort shown by your teacher.</p>{boardResourceButtons()}<div className="resource-caution"><ShieldCheck /><p>Some recent papers, examiner materials or mark schemes are restricted to registered centres. TMP Study links to official sources; it does not host or reproduce exam-board papers.</p></div></div><div className="resource-main"><span className="eyebrow">MORE OFFICIAL ROUTES</span><div className="resource-board-stack">{BOARDS.map((board) => <div key={board.id}><span>{board.name}</span><a href={board.papersUrl} target="_blank" rel="noreferrer">Past papers <ArrowUpRight size={14} /></a><a href={board.specUrl} target="_blank" rel="noreferrer">Specifications <ArrowUpRight size={14} /></a></div>)}</div></div></section>}
        </>}

        {tab === 'flashcards' && <>
          <section className="page-intro compact-intro"><div className="eyebrow">RETRIEVE · REPEAT · REMEMBER <span className="eyebrow-line" /></div><h1>Flip into<br /><em>focus.</em></h1><p>Say the answer first. Flip only when you’re ready. Mark how it felt to help shape your review.</p></section>
          <section className="study-context-strip"><div className="context-subject"><span className="context-glyph">{selectedSubject.glyph}</span><div><span className="eyebrow">TODAY’S DECK</span><strong>{selectedSubject.title}</strong></div></div>{selectContext()}<label className="topic-select-label"><span>Topic</span><select value={topic} onChange={(event) => { setTopic(event.target.value); setCardIndex(0); setFlipped(false); }} aria-label="Flashcard topic">{topics.map((item) => <option key={item}>{item}</option>)}</select></label></section>
          {generationControls()}
          <section className="flashcard-stage">
            <div className="flashcard-topline"><span>{activeCards.length ? `${String(Math.min(cardIndex + 1, activeCards.length)).padStart(2, '0')} / ${String(activeCards.length).padStart(2, '0')}` : 'READY WHEN YOU ARE'}</span><span>{storedDeckCompletion} reviewed in this deck</span><button className="button generation-button" onClick={generateCards} disabled={aiBusy || !selectedCoursePack}><Sparkles size={15} /> {aiBusy ? 'Making cards…' : 'Generate 16 flashcards'}</button><button className="button generation-button secondary-generation" onClick={() => generateReviewedQuiz(recentlyReviewedCards)} disabled={aiBusy || !selectedCoursePack || recentlyReviewedCards.length < 3} title={recentlyReviewedCards.length < 3 ? 'Review at least 3 cards before making this test' : 'Build a ten-question AI quiz from the cards reviewed in this session'}><FileQuestion size={15} /> Test revised cards · 10 Q</button><button className="text-button" onClick={() => { setCardIndex(0); setFlipped(false); }}>Restart <RotateCcw size={14} /></button></div>
            {currentCard ? <>
              <button className={`flashcard ${flipped ? 'is-flipped' : ''}`} onClick={() => setFlipped((value) => !value)} aria-label={flipped ? 'Show question' : 'Flip card to reveal answer'}>
                <span className="flashcard-corner">TMP / STUDY</span><span className="flashcard-chip">{currentCard.topic || topic}{currentCard.tag && <i>· {currentCard.tag}</i>}</span><span className="flashcard-text">{flipped ? currentCard.back : currentCard.front}</span><span className="flip-hint">{flipped ? 'TAP TO SEE QUESTION' : 'TAP OR PRESS SPACE TO FLIP'} <ArrowDown size={15} /></span>
              </button>
              <div className="flashcard-controls"><button className="round-control" onClick={previousCard} aria-label="Previous card"><ArrowLeft /></button>{flipped ? <div className="rating-group"><span>How well did you know it?</span><div><button className="rating-again" onClick={() => reviewCard('again')}><span>Again</span><small>A</small></button><button className="rating-good" onClick={() => reviewCard('good')}><span>Got it</span><small>G</small></button><button className="rating-easy" onClick={() => reviewCard('easy')}><span>Easy</span><small>E</small></button></div></div> : <button className="button button-dark reveal-button" onClick={() => setFlipped(true)}>Reveal answer <ArrowDown size={15} /></button>}<button className="round-control" onClick={nextCard} aria-label="Next card"><ArrowRight /></button></div>
            </> : <div className="empty-state flash-empty"><span className="empty-illustration"><LibraryBig /></span><h3>This deck is ready to be made.</h3><p>Ask Puter to create an original deck for <b>{selectedSubject.title}</b> · {topic}. Generated cards are study aids, so check them against your official specification.</p><button className="button generation-button" onClick={generateCards} disabled={aiBusy || !selectedCoursePack}>{aiBusy ? 'Making your cards…' : <><Sparkles size={16} /> Generate 16 flashcards with Puter</>}</button><button className="text-button" onClick={() => go('course')}>Open course map <ArrowRight size={14} /></button></div>}
          </section><p className="keyboard-note"><Command size={14} /> Space to flip <span>·</span> ← → to move <span>·</span> A / G / E to review</p>
        </>}

        {tab === 'quiz' && <>
          <section className="page-intro compact-intro"><div className="eyebrow">LOW-STAKES PRACTICE <span className="eyebrow-line" /></div><h1>Check what<br /><em>stuck.</em></h1><p>Quick retrieval practice with a useful explanation after every answer.</p></section>
          <section className="quiz-context panel">{selectContext()}<div className="quiz-topic"><span>Topic focus</span><select value={topic} onChange={(event) => setTopic(event.target.value)}>{topics.map((item) => <option key={item}>{item}</option>)}</select></div><button className="button button-lilac" onClick={generateQuiz} disabled={aiBusy || !selectedCoursePack}><Sparkles size={16} /> {aiBusy ? 'Building a quiz…' : 'Create new AI quiz'}</button></section>
          {generationControls()}
          {!activeQuiz.length ? <div className="empty-state quiz-empty"><FileQuestion /><h3>Choose a subject and make a fresh quiz.</h3><p>Built-in starter questions are available for core subjects; Puter can draft an original ten-question quiz for your selected course and focus.</p><button className="button button-dark" onClick={generateQuiz} disabled={aiBusy || !selectedCoursePack}>Create a quiz <Sparkles size={15} /></button></div> : quizDone ? <section className="quiz-result panel"><span className="eyebrow">SESSION COMPLETE</span><div className="result-score">{quizScore}<span> / {activeQuiz.length}</span></div><h2>{quizScore === activeQuiz.length ? 'A clean sweep.' : 'Good practice.'}</h2><p>Every answer is information. Review what felt uncertain, then have another go later.</p><button className="button button-dark" onClick={() => startQuiz(activeQuiz)}><RotateCcw size={15} /> Try again</button><button className="text-button" onClick={() => go('flashcards')}>Review flashcards <ArrowRight size={14} /></button></section> : <section className="quiz-card panel"><div className="quiz-progress-top"><span className="eyebrow">QUESTION {String(quizIndex + 1).padStart(2, '0')} <span>OF {String(activeQuiz.length).padStart(2, '0')}</span></span><div className="quiz-progress-track"><i style={{ width: `${((quizIndex + 1) / activeQuiz.length) * 100}%` }} /></div></div><span className="topic-chip">{currentQuestion.topic || topic}</span><h2>{currentQuestion.question}</h2><div className="answer-options">{currentQuestion.options.map((option, index) => <button key={`${currentQuestion.id}-${index}`} onClick={() => quizChoice === null && setQuizChoice(index)} aria-pressed={quizChoice === index} className={`answer-option ${quizChoice === index ? (index === currentQuestion.answerIndex ? 'correct' : 'incorrect') : ''} ${quizChoice !== null && index === currentQuestion.answerIndex ? 'show-correct' : ''}`}><span>{String.fromCharCode(65 + index)}</span>{option}{quizChoice !== null && index === currentQuestion.answerIndex && <Check size={17} />}</button>)}</div>{quizChoice !== null && <div role="status" aria-live="polite" className={`quiz-explanation ${quizChoice === currentQuestion.answerIndex ? 'is-correct' : 'is-wrong'}`}><strong>{quizChoice === currentQuestion.answerIndex ? 'That’s right.' : 'Not quite — here’s why.'}</strong><p>{currentQuestion.explanation}</p></div>}<div className="quiz-bottom"><span><ShieldCheck size={15} /> Original revision practice</span><button className="button button-dark" disabled={quizChoice === null} onClick={advanceQuiz}>{quizIndex + 1 === activeQuiz.length ? 'See results' : 'Next question'} <ArrowRight size={15} /></button></div></section>}
          <p className="fine-print centered">Quick quizzes and mocks are original TMP Study practice. AI-generated questions are not official exam-board material and may need checking.</p>
        </>}

        {tab === 'mocks' && <>
          <section className="page-intro"><div className="eyebrow">AI PAPER + SELF-MARK SCHEME · OPTIONAL ONLINE FEEDBACK <span className="eyebrow-line" /></div><h1>Mock exams,<br /><em>your way.</em></h1><p>Generate an original subject-shaped paper and a separate indicative mark scheme for self-marking on paper. Optional AI feedback only marks answers typed into TMP Study.</p></section>
          {!activeMockExam ? <>
            <section className="mock-builder panel"><div className="panel-top"><div><span className="eyebrow">BUILD A MOCK EXAM</span><small className="library-caption">AI chooses the question count · aim around {selectedMockPlanTarget} marks · minimum {MINIMUM_MOCK_PAPER_MARKS} marks · no upper limit · suggested time {selectedMockPlan.durationMinutes} minutes</small></div><span className="mock-count">{MINIMUM_MOCK_PAPER_MARKS}+ MARKS</span></div>{selectContext()}<label className="topic-select-label mock-topic-select"><span>Paper coverage</span><select value={mockCoverage} onChange={(event) => setMockCoverage(event.target.value as 'course' | 'topic')} disabled={aiBusy}><option value="course">Whole course · all verified topics</option><option value="topic">Selected topic only</option></select></label>{mockCoverage === 'topic' && <label className="topic-select-label mock-topic-select"><span>Course topic</span><select value={topic} onChange={(event) => setTopic(event.target.value)}>{topics.map((item) => <option key={item}>{item}</option>)}</select></label>}<p className="mock-coverage-note">{mockCoverage === 'course' ? `This paper draws across the full verified course-topic map (${topics.length} topics). The AI chooses a suitable question count and covers as many verified topics as that count allows.` : `This paper focuses on ${topic}. You can choose any verified course topic.`}</p></section>
            {selectedMockPlan.id === 'gcse-mathematics-mixed' && <label className="mock-calculator-select"><span>Maths paper mode</span><select value={mockCalculatorMode} onChange={(event) => setMockCalculatorMode(event.target.value as 'calculator' | 'non-calculator')} aria-label="Maths paper mode"><option value="non-calculator">Non-calculator practice</option><option value="calculator">Calculator practice</option></select></label>}
            {generationControls()}
            <button className="button generation-button mock-generate-button" onClick={() => generateMockExam()} disabled={aiBusy || !selectedCoursePack}><Sparkles size={17} /> {aiBusy ? 'Creating your paper…' : `Generate mock paper (${MINIMUM_MOCK_PAPER_MARKS}+ marks, no upper limit) with AI`} <ArrowRight size={16} /></button>
            <p className="fine-print">This is an original, non-official AI study paper. Check its subject coverage and assumptions against the current course specification.</p>
          </> : <>
            <section className="mock-session-head panel"><div className="mock-session-title"><span className="eyebrow">YOUR TMP STUDY MOCK EXAM · AI-GENERATED</span><h2>{selectedSubject.title} · {activeMockExam.coverageMode === 'course' ? 'Whole course' : topic}</h2><p>{qualification} · {selectedBoard.name}{selectedCoursePack?.courseVariant ? ` · ${selectedCoursePack.courseVariant}` : ''}</p><div className="mock-paper-facts">{activeMockExam.paperVariantLabel && <span>{activeMockExam.paperVariantLabel}</span>}<span>Suggested time: {formatDuration(activeMockExam.durationMinutes)}</span><span>{mockExamTotalMarks} total marks</span><span>{activeMockExam.questions.length} questions · {activeMockExam.coveredTopics.length} topics</span></div></div>
              <div className="mock-session-actions"><span>{activeMockExam.submitted ? `${mockExamAwardedMarks} / ${mockExamTotalMarks} marks` : `${mockExamAnswered} / ${activeMockExam.questions.length} answered`}</span><button className="button generation-button mock-export-button" onClick={() => printMockExport('paper')}><Printer size={15} /> Print / Save question paper PDF</button><button className="button secondary-generation" onClick={() => printMockExport('mark-scheme')}><Download size={15} /> Print / Save mark scheme PDF</button><button className="button secondary-generation" onClick={() => setMockExam(null)} disabled={activeMockExam.marking}>Create another</button></div><p className="mock-export-note">Save the question paper and mark scheme separately, then write and mark answers on paper. Optional AI marking scores only answers entered in the boxes below; do not submit if you completed the paper offline. PDF export opens your browser’s print dialog; choose <b>Save as PDF</b>.</p>
            </section>
            {activeMockExam.marking && <p className="mock-marking-status" role="status" aria-live="polite">Your answers are being marked against the indicative rubric. Keep this page open for a moment.</p>}
            <div className="mock-question-list">{activeMockExam.questions.map((question, questionIndex) => {
              const result = activeMockExam.results?.[questionIndex];
              const answerLines = Math.min(10, Math.max(1, Math.ceil(question.marks * 0.75)));
              return <section className="mock-question panel" key={`${questionIndex}-${question.topic}`}><div className="mock-question-heading"><span className="eyebrow">QUESTION {String(mockQuestionNumber(activeMockExam.questions, questionIndex)).padStart(2, '0')} <span className="mock-type-chip">{question.responseType.replace('-', ' ')}</span>{question.section && <span className="mock-type-chip">{question.section}</span>}{activeMockExam.coverageMode === 'course' && <span className="mock-type-chip mock-topic-chip">{question.topic}</span>}</span><span className="mock-mark-value">{question.marks} {question.marks === 1 ? 'MARK' : 'MARKS'}</span></div><h2>{question.question}</h2>{question.diagram && <MockExamDiagram diagram={question.diagram} />}<label className="mock-answer-label" htmlFor={`mock-answer-${questionIndex}`}>Your answer</label><textarea id={`mock-answer-${questionIndex}`} className="mock-answer-field" value={activeMockExam.answers[questionIndex]} onChange={(event) => setMockExam((previous) => previous ? { ...previous, answers: previous.answers.map((answer, index) => index === questionIndex ? event.target.value : answer) } : previous)} disabled={activeMockExam.submitted || activeMockExam.marking} rows={Math.min(12, Math.max(2, Math.ceil(question.marks / 1.5)))} maxLength={question.marks >= 40 ? 12000 : question.marks >= 20 ? 6000 : question.marks >= 8 ? 2500 : question.marks >= 5 ? 1500 : 500} placeholder={question.responseType === 'calculation' ? 'Show your working and include units where relevant…' : 'Write your response here…'} />
                {activeMockExam.submitted && result && <div className="mock-mark-feedback"><div className="mock-award">AI indicative mark: <strong>{result.marksAwarded} / {question.marks}</strong></div><p>{result.feedback}</p><details><summary>View indicative points and example answer</summary><ul>{question.markScheme.map((point, index) => <li key={`${index}-${point}`}>{point}</li>)}</ul><p><strong>Example answer:</strong> {question.modelAnswer}</p></details></div>}
                <div className="mock-question-spacer" aria-hidden="true">{!activeMockExam.submitted && Array.from({ length: answerLines }, (_, index) => <i key={index} />)}</div>
              </section>;
            })}</div>
            {!activeMockExam.submitted && <button className="button generation-button mock-submit-button" onClick={submitMockExam} disabled={activeMockExam.marking}>{activeMockExam.marking ? <><Sparkles size={16} /> Marking your answers…</> : <><CheckCircle2 size={17} /> Submit typed answers for AI feedback</>}</button>}
            {activeMockExam.submitted && <section className="mock-result panel"><span className="eyebrow">INDICATIVE MARKED RESULT · NOT AN OFFICIAL GRADE</span><h2>{mockExamAwardedMarks} / {mockExamTotalMarks}</h2><p>{Math.round((mockExamAwardedMarks / Math.max(1, mockExamTotalMarks)) * 100)}% of available marks. Review the feedback and indicative mark scheme; the AI marker may be imperfect.</p><button className="button generation-button" onClick={() => printMockExport('mark-scheme')}><Download size={16} /> Print / Save mark scheme PDF</button></section>}
            <p className="fine-print centered">The separate indicative mark-scheme PDF is available before submission for paper self-marking. AI scores are optional estimates based only on answers typed in TMP Study; they are not part of the mark scheme. These are original practice resources, not official exam-board documents.</p>
          </>}
          {activeMockExam && <>
            <article className="mock-print-document mock-print-paper">
              <header className="print-paper-header"><div className="print-brand"><TMPMark small /><span><b>TMP STUDY</b><small>FREE ORIGINAL REVISION PRACTICE</small></span><span className="print-practice-label">MOCK EXAM</span></div><p className="print-overline">ORIGINAL AI-GENERATED PRACTICE · NOT AN EXAM-BOARD PAPER</p><h1>TMP Study Mock Exam</h1><h2>{selectedSubject.title}</h2><p className="print-course-line">{qualification} · {selectedBoard.name}{selectedCoursePack?.courseVariant ? ` · ${selectedCoursePack.courseVariant}` : ''}{activeMockExam.paperVariantLabel ? ` · ${activeMockExam.paperVariantLabel}` : ''}</p>
                <div className="print-paper-meta"><div><small>TOPIC COVERAGE</small><strong>{activeMockExam.coverageMode === 'course' ? `Whole course (${activeMockExam.coveredTopics.length} topics)` : topic}</strong></div><div><small>TIME ALLOWED</small><strong>{formatDuration(activeMockExam.durationMinutes)}</strong></div><div><small>TOTAL MARKS</small><strong>{mockExamTotalMarks}</strong></div></div>
                <div className="print-candidate-grid"><div>Candidate name <i /></div><div>Candidate number <i /></div><div>Centre number <i /></div></div>
                <section className="print-instructions"><h3>Instructions to candidates</h3><ol>{activeMockExam.instructions.map((instruction, index) => <li key={`${index}-${instruction}`}>{instruction}</li>)}</ol><p>Marks for each question or part-question are shown in square brackets. The question paper does not include answers.</p></section>
              </header>
              <main className="print-question-paper">{activeMockExam.questions.map((question, questionIndex) => <div className="print-question-group" key={`paper-${questionIndex}`}>{question.section && (questionIndex === 0 || activeMockExam.questions[questionIndex - 1].section !== question.section) && <p className="print-section-label">{question.section}</p>}<section className="print-question"><div className="print-question-heading"><strong>Question {mockQuestionNumber(activeMockExam.questions, questionIndex)}{activeMockExam.coverageMode === 'course' && <span className="print-topic-label"> · {question.topic}</span>}</strong><b>[{question.marks} {question.marks === 1 ? 'mark' : 'marks'}]</b></div><p>{question.question}</p>{question.diagram && <MockExamDiagram diagram={question.diagram} />}<div className="print-answer-lines">{Array.from({ length: Math.min(10, Math.max(1, Math.ceil(question.marks * 0.75))) }, (_, index) => <i key={index} />)}</div></section>{activeMockExam.profileId === 'aqa-gcse-english-language' && <section className="print-response-page"><div className="print-question-heading"><strong>Response space · Question {mockQuestionNumber(activeMockExam.questions, questionIndex)}</strong><b>{question.marks} marks</b></div>{Array.from({ length: question.marks >= 40 ? 38 : question.marks >= 20 ? 30 : 18 }, (_, index) => <i key={index} />)}</section>}</div>)}</main>
              <footer className="print-paper-footer"><span>© TMP Study · Original AI-generated practice · Not official exam-board material</span><span>Check answers and course coverage against the current specification.</span></footer>
            </article>
            <article className="mock-print-document mock-print-mark-scheme">
              <header className="print-paper-header"><div className="print-brand"><TMPMark small /><span><b>TMP STUDY</b><small>FREE ORIGINAL REVISION PRACTICE</small></span><span className="print-practice-label">INDICATIVE MARK SCHEME</span></div><p className="print-overline">AI-GENERATED · NOT OFFICIAL · REVIEW AGAINST THE CURRENT SPECIFICATION</p><h1>TMP Study Mock Exam</h1><h2>Indicative Mark Scheme · {selectedSubject.title}</h2><p className="print-course-line">{qualification} · {selectedBoard.name}{selectedCoursePack?.courseVariant ? ` · ${selectedCoursePack.courseVariant}` : ''}{activeMockExam.paperVariantLabel ? ` · ${activeMockExam.paperVariantLabel}` : ''} · {activeMockExam.coverageMode === 'course' ? 'Whole course' : topic}</p><div className="print-paper-meta"><div><small>AVAILABLE MARKS</small><strong>{mockExamTotalMarks}</strong></div><div><small>TIME ALLOWED</small><strong>{formatDuration(activeMockExam.durationMinutes)}</strong></div></div><p className="print-disclaimer">Self-mark against the criteria below. Accept equivalent correct methods and answers, award only marks earned up to each question maximum, and check working and units where relevant. This AI-generated scheme is indicative, not an official board scheme.</p></header>
              <main className="print-mark-scheme">{activeMockExam.questions.map((question, questionIndex) => <section className="print-scheme-question" key={`scheme-${questionIndex}`}><div className="print-question-heading"><strong>Question {mockQuestionNumber(activeMockExam.questions, questionIndex)}{activeMockExam.coverageMode === 'course' && <span className="print-topic-label"> · {question.topic}</span>}</strong><b>{question.marks} marks available</b></div><p className="print-scheme-question-text">{question.question}</p>{question.diagram && <MockExamDiagram diagram={question.diagram} />}<h3>Indicative mark criteria</h3><ul>{question.markScheme.map((point, index) => <li key={`${index}-${point}`}>{point}</li>)}</ul><p><strong>Example answer:</strong> {question.modelAnswer}</p></section>)}</main>
              <footer className="print-paper-footer"><span>© TMP Study · AI indicative mark scheme · Not official</span><span>Check all factual content against the current specification.</span></footer>
            </article>
          </>}
        </>}
        {tab === 'coursework' && <>
          <section className="page-intro"><div className="eyebrow">PROJECTS · NEA · COURSEWORK <span className="eyebrow-line" /></div><h1>Make the work<br /><em>your own.</em></h1><p>Organise a project, practise your planning, and keep the assessment rules for your exact board in view.</p></section>
          <div className="coursework-grid"><section className="panel coursework-panel"><span className="eyebrow">A COURSEWORK WORKFLOW</span><h2>Move from brief<br />to reflection.</h2><div className="coursework-steps">{[['01','Read the brief','Highlight deliverables, constraints and the assessment objectives.'],['02','Plan the evidence','Map what you will create, collect or test to each objective.'],['03','Keep a process log','Record decisions, trials, feedback and changes as they happen.'],['04','Review the criteria','Use your teacher’s board-specific rubric; do not rely on a generic checklist.']].map(([number, title, detail]) => <div className="coursework-step" key={number}><span>{number}</span><div><strong>{title}</strong><p>{detail}</p></div></div>)}</div><button className="button button-dark" onClick={() => { setAiQuestion(`Help me make a planning checklist for my ${selectedSubject.title} coursework. Do not write assessed work for me. Ask what the project brief is and help me map my own evidence to criteria.`); go('ai'); }}>Plan with the study assistant <Sparkles size={15} /></button></section><aside className="coursework-right"><div className="panel rule-card"><ShieldCheck /><span className="eyebrow">ASSESSMENT RULES</span><h3>Check the rules<br />before you submit.</h3><p>NEA, coursework, practical and placement requirements differ by course, centre and exam series.</p><a href={selectedBoard.specUrl} target="_blank" rel="noreferrer">Open {selectedBoard.name} guidance <ArrowUpRight size={14} /></a></div><div className="panel coursework-note"><span className="note-sticker">A NOTE</span><p>TMP Study can help you plan and understand. Your submitted work should be your own and follow your centre’s rules on AI assistance.</p><a href="mailto:support@tmp-inc.uk">Ask us a question</a></div></aside></div>
        </>}

        {tab === 'ai' && <>
          <section className="page-intro ai-intro"><div className="eyebrow">PUTER-POWERED AI · YOU’RE IN CONTROL <span className="eyebrow-line" /></div><h1>Let’s make it<br /><em>make sense.</em></h1><p>Your study companion can explain a topic, give you a fresh angle, or generate original practice. AI can be wrong—always check exam-specific details.</p></section>
          <div className="ai-context-card">{selectContext()}<div className="ai-current-topic"><span>Current topic</span><select value={topic} onChange={(event) => setTopic(event.target.value)}>{topics.map((item) => <option key={item}>{item}</option>)}</select></div></div>
          {generationControls()}
          <section className="ai-workspace"><div className="ai-prompt-column"><span className="eyebrow">TRY A PROMPT</span>{aiModelProgress && <p className="fine-print" role="status">{aiModelProgress}</p>}<button onClick={() => askAssistant(`Explain ${topic} in ${selectedSubject.title} in simple steps, then ask me three retrieval questions.`)}><span className="prompt-icon"><Brain /></span><span><b>Explain a tricky topic</b><small>One clear explanation, three recall questions.</small></span><ArrowRight size={16} /></button><button className="ai-prompt-generate" onClick={generateCards} disabled={aiBusy || !selectedCoursePack}><span className="prompt-icon"><Layers3 /></span><span><b>Generate 16 flashcards</b><small>Use your selected course, focus and notes.</small></span><ArrowRight size={16} /></button><button className="ai-prompt-generate" onClick={() => go('mocks')} disabled={!selectedCoursePack}><span className="prompt-icon"><FileQuestion /></span><span><b>Create a mock exam</b><small>AI chooses the question count · mixed mark values · {MINIMUM_MOCK_PAPER_MARKS}+ marks · no upper limit · AI feedback after submission.</small></span><ArrowRight size={16} /></button><div className="ai-safety-note"><ShieldCheck size={17} /><p>Your question and optional notes are sent to Puter over the internet for AI processing. Sign in to a Puter account in Account & settings. Puter controls availability and account limits. Generated work is a study aid, not verified board content.</p></div></div><div className="ai-chat-column"><div className="chat-header"><span className="ai-avatar"><Sparkles size={17} /></span><div><b>TMP Study assistant</b><small>Puter AI · account-based access</small></div><span className="online-light" /></div><div className="chat-body">{aiOutput?.scopeKey === studyContextKey ? <div className="assistant-response"><div className="response-toolbar"><span className="response-label">STUDY RESPONSE · AI GENERATED</span><button className="response-copy" type="button" onClick={copyAssistantResponse}><Copy size={13} /> Copy</button></div><Suspense fallback={<p className="response-text">Formatting your study response…</p>}><AssistantMarkdown text={aiOutput.text} /></Suspense><p className="response-footnote">Check facts and course-specific rules against your current official specification.</p></div> : <div className="chat-empty"><span className="chat-empty-mark"><Sparkles /></span><h3>What are you working on?</h3><p>Ask for an explanation, a revision plan or an original practice question. Your selected course is attached to each request.</p><div className="suggested-prompts"><button onClick={() => askAssistant(`Explain ${topic} in ${selectedSubject.title} step by step, with one worked example and a quick recall check.`)}>Explain this topic</button><button onClick={() => askAssistant(`Give me a 15-minute revision plan for ${topic} in ${selectedSubject.title}, then ask me three recall questions.`)}>Make a revision plan</button></div></div>}{aiBusy && <div className="typing-indicator"><i /><i /><i /><span>Putting together your study response…</span></div>}</div><div className="chat-composer"><textarea value={aiQuestion} onChange={(event) => setAiQuestion(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); askAssistant(); } }} placeholder="Ask about a topic, method, or revision plan…" rows={3} aria-label="Ask the study assistant" /><div><span>Enter to send · Shift + Enter for a new line</span><button className="send-button" onClick={() => askAssistant()} disabled={aiBusy || !aiQuestion.trim()} aria-label="Send question"><ArrowUpRight size={19} /></button></div></div></div></section>
        </>}

        {tab === 'account' && <>
          <section className="page-intro"><div className="eyebrow">YOUR STUDY DATA <span className="eyebrow-line" /></div><h1>Make it yours.<br /><em>Keep it safe.</em></h1><p>Study without an account on this device, or connect Supabase to sign in and sync your private progress.</p></section>
          <section className="account-layout"><div className="panel account-panel"><div className="account-card-head"><span className="account-icon"><GraduationCap /></span><div><span className="eyebrow">STUDENT ACCOUNT</span><h2>{user ? 'You’re signed in.' : 'Pick up anywhere.'}</h2></div></div>{user ? <div className="signed-in-view"><div className="signed-user"><span className="account-dot signed-in" /><div><b>{user.email}</b><small>Synced through your Supabase project</small></div></div><div className="sync-info"><CheckCircle2 size={17} /> Your sign-in is handled by Supabase Auth. Row-level security is required for private progress syncing.</div><button className="button button-dark" onClick={handleSignOut}><LogOut size={15} /> Sign out</button></div> : <><div className="auth-tabs"><button className={authMode === 'sign-in' ? 'active' : ''} onClick={() => setAuthMode('sign-in')}>Sign in</button><button className={authMode === 'sign-up' ? 'active' : ''} onClick={() => setAuthMode('sign-up')}>Create account</button></div>{!hasSupabaseConfig() && <div className="configuration-prompt"><CircleHelp /><div><b>Connect your Supabase project first.</b><p>Use your project URL and publishable key. Never paste a secret or service-role key.</p></div></div>}<label className="form-label">Email address<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" autoComplete="email" /></label><label className="form-label">Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 6 characters" autoComplete={authMode === 'sign-in' ? 'current-password' : 'new-password'} /></label><button className="button button-dark auth-submit" onClick={handleAuth} disabled={authBusy || !hasSupabaseConfig() || !email || password.length < 6}>{authBusy ? 'Working…' : authMode === 'sign-in' ? <><LogIn size={16} /> Sign in</> : <>Create free account <ArrowRight size={15} /></>}</button><p className="fine-print">Your authentication and cloud progress are stored in your Supabase project. TMP Study never needs your database secret key.</p></>}</div>
          <div className="account-side"><PuterAccountPanel /><div className="panel local-progress-card"><div className="account-overall-heading"><span className="eyebrow">OVERALL PROGRESS</span><span>{progress.savedCourses.length} courses saved</span></div><span className="eyebrow">THIS DEVICE</span><div className="device-stats"><div><strong>{progress.cardsReviewed}</strong><small>cards reviewed</small></div><div><strong>{progressPercent}%</strong><small>quiz accuracy</small></div><div><strong>{progress.completedLessons.length}</strong><small>lessons done</small></div><div><strong>{progress.quizAttempts}</strong><small>quiz answers</small></div></div><p>{user ? 'Your cloud account keeps your study progress private to your sign-in.' : 'Without sign-in, study progress stays in local browser storage on this device.'}</p></div><div className="panel account-subject-progress"><div className="panel-top"><span className="eyebrow">SUBJECT PROGRESS</span><b>{progressBySubject.length} tracked</b></div>{progressBySubject.length ? <div className="subject-progress-list">{progressBySubject.map((item) => <div className="subject-progress-row" key={item.key}><span className="saved-course-glyph">{item.glyph}</span><div className="subject-progress-main"><strong>{item.title}</strong><small>{item.qualification} · {item.cards} card reviews · {item.lessons} lessons</small></div><div className="subject-progress-metric"><b>{item.attempts ? `${Math.round(item.correct / item.attempts * 100)}%` : '—'}</b><small>{item.attempts ? `${item.correct}/${item.attempts} correct` : 'No quiz yet'}</small></div></div>)}</div> : <p className="saved-course-empty">Open a course to track progress by subject.</p>}</div><div className="panel supabase-setup"><div className="panel-top"><span className="eyebrow">SUPABASE CONNECTION</span><span className={`connection-pill ${hasSupabaseConfig() ? 'connected' : ''}`}><i />{hasSupabaseConfig() ? 'Configured' : 'Not set up'}</span></div><details className="setup-details" open={!hasSupabaseConfig()}><summary>{hasSupabaseConfig() ? 'Update project settings' : 'Connect your project'}</summary><p>Paste your project URL and <b>publishable</b> key from Supabase → Connect. The key is public by design and must be protected with Row Level Security.</p><label className="form-label">Project URL<input type="url" value={configUrl} onChange={(event) => setConfigUrl(event.target.value)} placeholder="https://your-project.supabase.co" /></label><label className="form-label">Publishable key<div className="key-input"><input type={showKey ? 'text' : 'password'} value={configKey} onChange={(event) => setConfigKey(event.target.value)} placeholder="sb_publishable_…" autoComplete="off" /><button onClick={() => setShowKey((value) => !value)}>{showKey ? 'Hide' : 'Show'}</button></div></label><button className="button button-lilac full-button" onClick={saveDatabaseSettings}>Save on this device <Check size={15} /></button><button className="text-button danger-text" onClick={() => { localStorage.removeItem('tmp-study:supabase-public-config:v1'); setConfigUrl(''); setConfigKey(''); setAuthTick((value) => value + 1); notify('Saved browser connection removed.'); }}>Remove saved configuration</button></details><div className="sql-setup"><div><b>One-time database setup</b><p>Run the user-owned progress-table SQL in Supabase SQL Editor to enable cloud sync.</p></div><button className="icon-button" onClick={copySql} aria-label="Copy SQL"><Copy size={16} /></button></div><button className="text-button" onClick={() => setShowSql((value) => !value)}>{showSql ? 'Hide setup SQL' : 'View setup SQL'} <ChevronDown size={14} /></button>{showSql && <pre className="sql-block">{SETUP_SQL}</pre>}</div></div></section>
        </>}
      </div>
      <footer className="site-footer"><div><TMPMark small /><span>Small steps, real progress.</span></div><span>Free to study · <a href="mailto:support@tmp-inc.uk">support@tmp-inc.uk</a></span><span>Original revision support, not an exam-board publication.</span></footer>
    </main>
    {toast && <div className="toast-message" role="status"><CheckCircle2 size={17} />{toast}</div>}
    {navOpen && <button className="mobile-overlay" onClick={() => setNavOpen(false)} aria-label="Close menu" />}
  </div>;
}

export default App;
