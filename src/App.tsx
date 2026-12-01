import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Brain, Check, CheckCircle2, ChevronDown,
  CircleHelp, Clock3, Code2, Command, Compass, Copy, FileQuestion, Flame, GraduationCap, Layers3,
  LibraryBig, LogIn, LogOut, Menu, MessageCircle, RotateCcw, Search, Settings2, ShieldCheck,
  Moon, Sparkles, Star, Sun, Target, X,
} from 'lucide-react';
import { BOARDS, QUALIFICATIONS, SUBJECTS, T_LEVEL_SUBJECTS, V_LEVEL_NOTE, type QualificationId, type Subject } from './data/catalog';
import { FLASHCARDS, LESSONS, QUIZZES, type Flashcard, type Question } from './data/study';
import { CONTENT_BANK_FLASHCARDS, CONTENT_BANK_QUESTIONS } from './data/bank';
import { askPuter, createPracticeCards, createPracticeQuiz } from './lib/puter';
import { EMPTY_PROGRESS, fetchCloudProgress, pushCloudProgress, readLocalProgress, writeLocalProgress, type ProgressState } from './lib/progress';
import { getCurrentUser, getSupabase, getSupabaseConfig, hasSupabaseConfig, saveSupabaseConfig, signIn, signOut, signUp } from './lib/supabase';
import type { User } from '@supabase/supabase-js';

type Tab = 'home' | 'explore' | 'course' | 'flashcards' | 'quiz' | 'coursework' | 'ai' | 'account';
type Track = 'Standard' | 'Foundation' | 'Higher' | 'Combined Science' | 'Triple Science';
type Theme = 'light' | 'dark';
const TAB_LABELS: Record<Tab, string> = { home: 'Home', explore: 'Explore subjects', course: 'Course room', flashcards: 'Flashcards', quiz: 'Quiz & mocks', coursework: 'Coursework studio', ai: 'Study assistant', account: 'Account & settings' };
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
    flashcards: <LibraryBig {...common} />, quiz: <FileQuestion {...common} />, coursework: <Target {...common} />,
    ai: <Sparkles {...common} />, account: <Settings2 {...common} />,
  };
  return icons[tab];
}
function timeGreeting() {
  const hour = new Date().getHours();
  return hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
}
function readableError(error: unknown): string {
  if (error instanceof Error) return error.message;
  return 'Something went wrong. Please try again.';
}
function renderInlineAssistantText(text: string, keyPrefix: string) {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g).map((part, index) => {
    const key = `${keyPrefix}-${index}`;
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={key}>{part.slice(2, -2)}</strong>;
    if (part.startsWith('`') && part.endsWith('`')) return <code key={key}>{part.slice(1, -1)}</code>;
    if (part.startsWith('*') && part.endsWith('*')) return <em key={key}>{part.slice(1, -1)}</em>;
    return <span key={key}>{part}</span>;
  });
}
function AssistantMarkdown({ text }: { text: string }) {
  const blocks = text.trim().split(/\n\s*\n/).filter(Boolean);
  return <div className="response-text">{blocks.map((block, index) => {
    const lines = block.split('\n');
    const heading = lines.length === 1 ? lines[0].match(/^(#{1,3})\s+(.+)$/) : null;
    if (heading) return <h3 key={index}>{renderInlineAssistantText(heading[2], `h${index}`)}</h3>;
    if (lines.every((line) => /^\s*[-*]\s+/.test(line))) return <ul key={index}>{lines.map((line, lineIndex) => <li key={lineIndex}>{renderInlineAssistantText(line.replace(/^\s*[-*]\s+/, ''), `u${index}-${lineIndex}`)}</li>)}</ul>;
    if (lines.every((line) => /^\s*\d+[.)]\s+/.test(line))) return <ol key={index}>{lines.map((line, lineIndex) => <li key={lineIndex}>{renderInlineAssistantText(line.replace(/^\s*\d+[.)]\s+/, ''), `o${index}-${lineIndex}`)}</li>)}</ol>;
    return <p key={index}>{lines.map((line, lineIndex) => <span key={lineIndex}>{lineIndex > 0 && <br />}{renderInlineAssistantText(line, `p${index}-${lineIndex}`)}</span>)}</p>;
  })}</div>;
}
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
  const scope = item as { qualification?: string; board?: string; track?: string };
  return Boolean(scope.qualification || scope.board || scope.track);
}
function contentMatchesScope(item: object, qualification: QualificationId, boardId: string, track: Track): boolean {
  const scope = item as { qualification?: string; board?: string; track?: string };
  if (scope.qualification && scope.qualification !== qualification) return false;
  if (scope.board && scope.board !== boardId) return false;
  if (track === 'Foundation' && scope.track === 'Higher') return false;
  // Higher is cumulative: it can include Foundation items as prerequisite review.
  return true;
}
function App() {
  const [tab, setTab] = useState<Tab>(() => (location.hash.replace('#/', '') as Tab) || 'home');
  const [qualification, setQualification] = useState<QualificationId>('GCSE');
  const [boardId, setBoardId] = useState('aqa');
  const [track, setTrack] = useState<Track>('Standard');
  const [subjectId, setSubjectId] = useState('mathematics');
  const [topic, setTopic] = useState('Algebra');
  const [searchTerm, setSearchTerm] = useState('');
  const [progress, setProgress] = useState<ProgressState>(() => readLocalProgress());
  const [loadedProgressOwner, setLoadedProgressOwner] = useState('pending');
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
  const [generatedCards, setGeneratedCards] = useState<Flashcard[]>([]);
  const [quizItems, setQuizItems] = useState<Question[]>([]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizChoice, setQuizChoice] = useState<number | null>(null);
  const [quizDone, setQuizDone] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiOutput, setAiOutput] = useState('');
  const [aiBusy, setAiBusy] = useState(false);
  const [toast, setToast] = useState('');
  const [navOpen, setNavOpen] = useState(false);
  const [courseTab, setCourseTab] = useState<'overview' | 'lesson' | 'resources'>('overview');
  const [authStateReady, setAuthStateReady] = useState(false);
  const [theme, setTheme] = useState<Theme>(() => {
    try {
      const saved = localStorage.getItem('tmp-study:theme:v1');
      if (saved === 'dark' || saved === 'light') return saved;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch { return 'light'; }
  });

  const selectedSubject = SUBJECTS.find((item) => item.id === subjectId) || SUBJECTS[0];
  const selectedBoard = BOARDS.find((item) => item.id === boardId) || BOARDS[0];
  const currentCourseLabel = `${qualification} · ${selectedSubject.title}`;
  const allCourseSubjects = useMemo(() => SUBJECTS.filter((item) => item.qualifications.includes(qualification)), [qualification]);
  const visibleSubjects = useMemo(() => allCourseSubjects.filter((item) => `${item.title} ${item.group} ${item.intro}`.toLowerCase().includes(searchTerm.toLowerCase())), [allCourseSubjects, searchTerm]);
  const topicKey = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, '');
  const allSubjectCards = [...(FLASHCARDS[subjectId] || []), ...CONTENT_BANK_FLASHCARDS.filter((item) => item.subjectId === subjectId)];
  const scopedCourseCards = allSubjectCards.filter((card) => hasExplicitScope(card) && contentMatchesScope(card, qualification, boardId, track));
  const generalCourseCards = allSubjectCards.filter((card) => !hasExplicitScope(card));
  const scopedTopicCards = scopedCourseCards.filter((card) => topicKey(card.topic).includes(topicKey(topic)) || topicKey(topic).includes(topicKey(card.topic)));
  const generalTopicCards = generalCourseCards.filter((card) => topicKey(card.topic).includes(topicKey(topic)) || topicKey(topic).includes(topicKey(card.topic)));
  const topicSeedCards = scopedTopicCards.length ? scopedTopicCards : generalTopicCards;
  const seedCards = topicSeedCards.length ? topicSeedCards : (scopedCourseCards.length ? scopedCourseCards : generalCourseCards);
  const activeCards = generatedCards.length ? generatedCards : seedCards;
  const deckKey = `${qualification}:${subjectId}:${topic}`;
  const currentCard = activeCards[cardIndex];
  const allSubjectQuiz = [...(QUIZZES[subjectId] || []), ...CONTENT_BANK_QUESTIONS.filter((item) => item.subjectId === subjectId)];
  const scopedCourseQuiz = allSubjectQuiz.filter((question) => hasExplicitScope(question) && contentMatchesScope(question, qualification, boardId, track));
  const generalCourseQuiz = allSubjectQuiz.filter((question) => !hasExplicitScope(question));
  const scopedTopicQuiz = scopedCourseQuiz.filter((question) => topicKey(question.topic).includes(topicKey(topic)) || topicKey(topic).includes(topicKey(question.topic)));
  const generalTopicQuiz = generalCourseQuiz.filter((question) => topicKey(question.topic).includes(topicKey(topic)) || topicKey(topic).includes(topicKey(question.topic)));
  const topicSeedQuiz = scopedTopicQuiz.length ? scopedTopicQuiz : generalTopicQuiz;
  const courseSeedQuiz = scopedCourseQuiz.length ? scopedCourseQuiz : generalCourseQuiz;
  const activeQuiz = quizItems.length ? quizItems : (topicSeedQuiz.length ? topicSeedQuiz : courseSeedQuiz);
  const currentQuestion = activeQuiz[quizIndex];
  const courseHasTrackChoice = qualification === 'GCSE' && (selectedSubject.isScience || ['mathematics', 'further-maths'].includes(selectedSubject.id));
  const isScienceTrack = qualification === 'GCSE' && Boolean(selectedSubject.isScience);
  const totalCatalogueTopics = SUBJECTS.reduce((sum, item) => sum + item.topics.length, 0);
  const getTopicInventory = (requestedTopic: string) => {
    const matches = (item: { topic: string }) => topicKey(item.topic).includes(topicKey(requestedTopic)) || topicKey(requestedTopic).includes(topicKey(item.topic));
    const scopedCardsForTopic = scopedCourseCards.filter(matches);
    const scopedQuestionsForTopic = scopedCourseQuiz.filter(matches);
    const cards = scopedCardsForTopic.length ? scopedCardsForTopic : generalCourseCards.filter(matches);
    const questions = scopedQuestionsForTopic.length ? scopedQuestionsForTopic : generalCourseQuiz.filter(matches);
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
    if (next === 'course' && selectedSubject.topics[0]) setTopic(selectedSubject.topics[0]);
  };
  const openSubject = (item: Subject) => {
    setSubjectId(item.id);
    setTopic(item.topics[0] || 'Overview');
    setCourseTab('overview');
    setCardIndex(0);
    setFlipped(false);
    setGeneratedCards([]);
    setQuizItems([]);
    go('course');
  };
  const updateProgress = (patch: Partial<ProgressState>) => {
    setProgress((previous) => ({ ...previous, ...patch, lastStudied: new Date().toISOString() }));
  };

  useEffect(() => {
    const onHashChange = () => {
      const next = location.hash.replace('#/', '') as Tab;
      if (['home', 'explore', 'course', 'flashcards', 'quiz', 'coursework', 'ai', 'account'].includes(next)) setTab(next);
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
    const ownerId = user?.id;
    if (!ownerId || loadedProgressOwner !== ownerId) return;
    const timer = window.setTimeout(() => {
      pushCloudProgress(progress, ownerId).catch(() => undefined);
    }, 800);
    return () => window.clearTimeout(timer);
  }, [progress, user?.id, loadedProgressOwner]);

  useEffect(() => {
    if (!courseHasTrackChoice && track !== 'Standard') setTrack('Standard');
  }, [courseHasTrackChoice, track]);

  useEffect(() => {
    setGeneratedCards([]);
    setQuizItems([]);
    setCardIndex(0);
    setFlipped(false);
    setQuizIndex(0);
    setQuizChoice(null);
    setQuizDone(false);
    setQuizScore(0);
  }, [qualification, boardId, track, topic]);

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
  function startQuiz(items?: Question[]) {
    const questions = items || (topicSeedQuiz.length ? topicSeedQuiz : courseSeedQuiz);
    setQuizItems(questions);
    setQuizIndex(0); setQuizChoice(null); setQuizDone(false); setQuizScore(0);
  }
  function advanceQuiz() {
    if (!currentQuestion || quizChoice === null) return;
    const correct = quizChoice === currentQuestion.answerIndex;
    const nextScore = quizScore + (correct ? 1 : 0);
    updateProgress({ quizAttempts: progress.quizAttempts + 1, quizCorrect: progress.quizCorrect + (correct ? 1 : 0) });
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
    setAiBusy(true);
    try {
      const cards = await createPracticeCards({ level: qualification, subject: selectedSubject.title, board: selectedBoard.name, track, topic });
      setGeneratedCards(cards.map((card, index) => ({ ...card, id: `ai-${Date.now()}-${index}`, topic: card.topic || topic, tag: 'AI-generated' })));
      setCardIndex(0); setFlipped(false); notify('Fresh AI flashcards are ready. Check them against your course specification.');
    } catch (error) { notify(readableError(error)); }
    finally { setAiBusy(false); }
  }
  async function generateQuiz() {
    setAiBusy(true);
    try {
      const questions = await createPracticeQuiz({ level: qualification, subject: selectedSubject.title, board: selectedBoard.name, track, topic, count: 5 });
      const converted = questions.map((question, index) => ({ ...question, id: `aiq-${Date.now()}-${index}`, topic: question.topic || topic }));
      setQuizItems(converted); startQuiz(converted); notify('An original AI quiz is ready. Check generated answers before relying on them.');
    } catch (error) { notify(readableError(error)); }
    finally { setAiBusy(false); }
  }
  async function askAssistant(text?: string) {
    const actualQuestion = (text || aiQuestion).trim();
    if (!actualQuestion) { notify('Write a question or pick a prompt to get started.'); return; }
    setAiBusy(true); setAiOutput('');
    const prompt = `You are TMP Study’s supportive exam revision tutor. Explain clearly and encourage active recall. Do not invent an exam-board rule or claim that you can see a live specification. Context: qualification ${qualification}; subject ${selectedSubject.title}; exam board ${selectedBoard.name}; tier/track ${track}; topic ${topic}. Learner question: ${actualQuestion}. If board-specific details matter, say what to check in the official specification. Clearly distinguish established subject facts from any uncertainty. Keep the response structured and useful for a learner.`;
    try { setAiOutput(await askPuter(prompt)); setAiQuestion(actualQuestion); }
    catch (error) { setAiOutput(`I couldn't connect to Puter AI just now. ${readableError(error)}`); }
    finally { setAiBusy(false); }
  }
  async function createMock() {
    const prompt = `Create a complete original ${qualification} ${selectedSubject.title} mock test for TMP Study, aligned only at a broad level with ${selectedBoard.name}. Topic focus: ${topic}. Track: ${track}. Write 10 varied questions with clear instructions, numbered parts, and mark allocations; state a suggested time and total marks. Then give a separate worked answer guide and indicative marking points for every question. Format with clear Markdown headings, short paragraphs, numbered questions, and readable lists. Do not reproduce or imitate an existing board paper or claim this is official. Because no course specification text was supplied, label assumptions and remind the student to compare it with the current official specification.`;
    await askAssistant(prompt);
    go('ai');
  }

  const progressPercent = progress.quizAttempts ? Math.round((progress.quizCorrect / progress.quizAttempts) * 100) : 0;
  const storedDeckCompletion = Math.min(activeCards.length, Object.keys(progress.reviews).filter((key) => key.startsWith(deckKey)).length);
  const topics = selectedSubject.topics;
  const lessonSubjectId = selectedSubject.id === 'mathematics' ? 'maths' : selectedSubject.id;
  const lessonKey = `${lessonSubjectId}-${topic.toLowerCase().includes('algebra') ? 'algebra' : topic.toLowerCase().includes('cell') ? 'cells' : topic.toLowerCase().includes('bond') ? 'bonding' : topic.toLowerCase().includes('energy') ? 'energy' : topic.toLowerCase().includes('algorithm') ? 'algorithms' : 'general'}`;
  const lesson = LESSONS[lessonKey] || null;

  function trackOptions() {
    if (qualification !== 'GCSE') return null;
    if (selectedSubject.isScience) return <select value={track} onChange={(event) => setTrack(event.target.value as Track)} aria-label="Science tier"><option value="Standard">Choose science route</option><option value="Foundation">Foundation</option><option value="Higher">Higher</option>{selectedSubject.id === 'combined-science' ? <option value="Combined Science">Combined Science</option> : <option value="Triple Science">Triple Science</option>}</select>;
    if (['mathematics', 'further-maths'].includes(selectedSubject.id)) return <select value={track} onChange={(event) => setTrack(event.target.value as Track)} aria-label="Maths tier"><option value="Standard">Choose tier</option><option value="Foundation">Foundation</option><option value="Higher">Higher</option></select>;
    return null;
  }
  function selectContext() {
    return <div className="context-controls">
      <label><span>Qualification</span><select value={qualification} onChange={(event) => { setQualification(event.target.value as QualificationId); setTrack('Standard'); }} aria-label="Qualification">{QUALIFICATIONS.map((item) => <option key={item.id} value={item.id}>{item.short}</option>)}</select></label>
      <label><span>Exam board</span><select value={boardId} onChange={(event) => setBoardId(event.target.value)} aria-label="Exam board">{BOARDS.map((board) => <option key={board.id} value={board.id}>{board.name}</option>)}</select></label>
      {trackOptions() && <label><span>Track</span>{trackOptions()}</label>}
    </div>;
  }
  function boardResourceButtons() {
    return <div className="resource-link-row"><a className="resource-button" href={selectedBoard.specUrl} target="_blank" rel="noreferrer"><BookOpen size={16} /> Specification <ArrowUpRight size={14} /></a><a className="resource-button" href={selectedBoard.papersUrl} target="_blank" rel="noreferrer"><FileQuestion size={16} /> Past papers <ArrowUpRight size={14} /></a></div>;
  }
  function CourseContext() {
    return <div className="course-context"><div className="course-context-inner"><span className="kicker">YOUR COURSE</span><strong>{selectedSubject.title}</strong><div>{qualification} <span>·</span> {selectedBoard.name}</div>{track !== 'Standard' && <em>{track}</em>}</div></div>;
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
        {(['home', 'explore', 'flashcards', 'quiz', 'coursework', 'ai'] as Tab[]).map((item) => <button key={item} className={`nav-item ${tab === item || (item === 'explore' && tab === 'course') ? 'active' : ''}`} onClick={() => go(item)}><NavIcon tab={item} /><span>{TAB_LABELS[item]}</span>{item === 'ai' && <span className="nav-spark">NEW</span>}</button>)}
      </nav>
      <div className="sidebar-course-label"><span>MY COURSE</span><button aria-label="Explore all courses" onClick={() => go('explore')}><ArrowUpRight size={14} /></button></div>
      <button className={`course-mini ${tab === 'course' ? 'selected' : ''}`} onClick={() => go('course')}><span className="course-mini-icon">{selectedSubject.glyph}</span><span><strong>{selectedSubject.title}</strong><small>{qualification} · {selectedBoard.name}</small></span><ChevronDown size={15} /></button>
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
          <div className="course-meta-row"><div className="course-meta-tags"><span>{qualification}</span><span>{selectedBoard.name}</span>{track !== 'Standard' && <span>{track}</span>}</div>{selectContext()}</div>
          <div className="course-tabs"><button className={courseTab === 'overview' ? 'active' : ''} onClick={() => setCourseTab('overview')}>Course map</button><button className={courseTab === 'lesson' ? 'active' : ''} onClick={() => setCourseTab('lesson')}>Smart lesson</button><button className={courseTab === 'resources' ? 'active' : ''} onClick={() => setCourseTab('resources')}>Board resources</button></div>
          <div className="course-direct-mock"><button className="text-button" onClick={createMock}><FileQuestion size={15} /> Build a {selectedSubject.title} mock test · 10 questions + answer guide <ArrowRight size={14} /></button></div>
          {courseTab === 'overview' && <div className="course-layout"><section className="topic-panel"><div className="panel-top"><span className="eyebrow">COURSE MAP</span><span className="unit-count">{topics.length} topic starters</span></div><div className="topic-list">{topics.map((item, index) => <button key={item} className={`topic-row ${topic === item ? 'selected' : ''}`} onClick={() => { setTopic(item); setCourseTab('lesson'); }}><span className="topic-index">{String(index + 1).padStart(2, '0')}</span><span><strong>{item}</strong><small>{getTopicInventory(item).cards} flashcards · {getTopicInventory(item).questions} questions loaded</small>{getTopicInventory(item).subtopics.length > 0 && <small className="topic-subtopic-counts">{getTopicInventory(item).subtopics.map((subtopic) => `${subtopic.name}: ${subtopic.cards} cards / ${subtopic.questions} questions`).join(' · ')}</small>}</span><ArrowRight size={16} /></button>)}</div><p className="course-honesty">Counts show built-in material currently loaded for each topic; small counts mean the built-in starter bank is thin, not that the syllabus is short. Use Puter to create extra practice; generated items are separate. The catalogue-wide goal is 200 flashcards + 200 questions for each of {totalCatalogueTopics} topic starters ({totalCatalogueTopics * 400} revision items). That total is a target, not a claim that every topic is already filled. Use your board’s links to check the exact course.</p></section><aside className="course-side"><div className="panel source-panel"><span className="eyebrow">YOUR EXAM BOARD</span><h3>{selectedBoard.name}</h3><p>{selectedBoard.note}</p>{boardResourceButtons()}</div><div className="panel quick-actions"><span className="eyebrow">PRACTISE THIS COURSE</span><button onClick={() => go('flashcards')}><LibraryBig size={17} /> Review flashcards <ArrowRight size={15} /></button><button onClick={() => { startQuiz(); go('quiz'); }}><FileQuestion size={17} /> Take a quick quiz <ArrowRight size={15} /></button><button onClick={() => go('coursework')}><Target size={17} /> Coursework & projects <ArrowRight size={15} /></button></div></aside></div>}
          {courseTab === 'lesson' && <section className="lesson-panel"><div className="lesson-main"><div className="eyebrow">LESSON STARTER <span className="lesson-ai-label">REVIEW THE SPECIFICATION</span></div><h2>{lesson?.title || topic}</h2><p className="lesson-summary">{lesson?.summary || `Use this topic page to build a clear explanation of ${topic.toLowerCase()} in ${selectedSubject.title}. Add the exact learning objective from your current ${selectedBoard.name} specification, then ask the study assistant to explain it step by step.`}</p><div className="lesson-step-list">{(lesson?.steps || ['Write the specific idea or process you need to learn.', 'Define key terms before using them in an explanation.', 'Use one worked example or piece of evidence.', 'Close the notes and retrieve the idea from memory.']).map((step, index) => <div key={step} className="lesson-step"><span>{String(index + 1).padStart(2, '0')}</span><p>{step}</p></div>)}</div><div className="lesson-check"><div><span className="eyebrow">QUICK CHECK</span><p>{lesson?.checkpoint || `In your own words, explain one important idea in ${topic.toLowerCase()}. What evidence or example supports it?`}</p></div><button className="button button-dark" onClick={() => { setAiQuestion(`Give me a hint for this checkpoint: ${lesson?.checkpoint || topic}`); go('ai'); }}>Get a hint <Sparkles size={15} /></button></div><p className="source-note">{lesson?.sourceNote || 'Course topic starter; enrich this page with your exact objective and verify board-specific detail.'}</p></div><aside className="lesson-aside"><div className="lesson-aside-top"><Sparkles /><span>MAKE IT CLICK</span></div><h3>Need a different explanation?</h3><p>Ask Puter to explain this topic at your level. AI answers can be wrong, so check the course source.</p><button className="button button-lilac" onClick={() => { setAiQuestion(`Teach me ${topic} in ${selectedSubject.title}. Start with the core idea, one worked example, and three retrieval questions.`); go('ai'); }}>Explain with AI <ArrowRight size={15} /></button><div className="lesson-aside-divider" /><button className="text-button" onClick={() => go('flashcards')}>Try flashcards <ArrowRight size={15} /></button></aside></section>}
          {courseTab === 'resources' && <section className="resource-page"><div className="panel resource-main"><span className="eyebrow">OFFICIAL SOURCE</span><h2>Start with the specification.</h2><p>{selectedBoard.note} Match the subject name, qualification code, tier and teaching cohort shown by your teacher.</p>{boardResourceButtons()}<div className="resource-caution"><ShieldCheck /><p>Some recent papers, examiner materials or mark schemes are restricted to registered centres. TMP Study links to official sources; it does not host or reproduce exam-board papers.</p></div></div><div className="resource-main"><span className="eyebrow">MORE OFFICIAL ROUTES</span><div className="resource-board-stack">{BOARDS.map((board) => <div key={board.id}><span>{board.name}</span><a href={board.papersUrl} target="_blank" rel="noreferrer">Past papers <ArrowUpRight size={14} /></a><a href={board.specUrl} target="_blank" rel="noreferrer">Specifications <ArrowUpRight size={14} /></a></div>)}</div></div></section>}
        </>}

        {tab === 'flashcards' && <>
          <section className="page-intro compact-intro"><div className="eyebrow">RETRIEVE · REPEAT · REMEMBER <span className="eyebrow-line" /></div><h1>Flip into<br /><em>focus.</em></h1><p>Say the answer first. Flip only when you’re ready. Mark how it felt to help shape your review.</p></section>
          <section className="study-context-strip"><div className="context-subject"><span className="context-glyph">{selectedSubject.glyph}</span><div><span className="eyebrow">TODAY’S DECK</span><strong>{selectedSubject.title}</strong></div></div>{selectContext()}<label className="topic-select-label"><span>Topic</span><select value={topic} onChange={(event) => { setTopic(event.target.value); setCardIndex(0); setFlipped(false); }} aria-label="Flashcard topic">{selectedSubject.topics.map((item) => <option key={item}>{item}</option>)}</select></label></section>
          <section className="flashcard-stage">
            <div className="flashcard-topline"><span>{activeCards.length ? `${String(Math.min(cardIndex + 1, activeCards.length)).padStart(2, '0')} / ${String(activeCards.length).padStart(2, '0')}` : 'READY WHEN YOU ARE'}</span><span>{storedDeckCompletion} reviewed in this deck</span>{activeCards.length > 0 && <button className="text-button" onClick={generateCards} disabled={aiBusy}><Sparkles size={14} /> {aiBusy ? 'Making cards…' : 'Create an AI deck'}</button>}<button className="text-button" onClick={() => { setCardIndex(0); setFlipped(false); }}>Restart <RotateCcw size={14} /></button></div>
            {currentCard ? <>
              <button className={`flashcard ${flipped ? 'is-flipped' : ''}`} onClick={() => setFlipped((value) => !value)} aria-label={flipped ? 'Show question' : 'Flip card to reveal answer'}>
                <span className="flashcard-corner">TMP / STUDY</span><span className="flashcard-chip">{currentCard.topic || topic}{currentCard.tag && <i>· {currentCard.tag}</i>}</span><span className="flashcard-text">{flipped ? currentCard.back : currentCard.front}</span><span className="flip-hint">{flipped ? 'TAP TO SEE QUESTION' : 'TAP OR PRESS SPACE TO FLIP'} <ArrowDown size={15} /></span>
              </button>
              <div className="flashcard-controls"><button className="round-control" onClick={previousCard} aria-label="Previous card"><ArrowLeft /></button>{flipped ? <div className="rating-group"><span>How well did you know it?</span><div><button className="rating-again" onClick={() => reviewCard('again')}><span>Again</span><small>A</small></button><button className="rating-good" onClick={() => reviewCard('good')}><span>Got it</span><small>G</small></button><button className="rating-easy" onClick={() => reviewCard('easy')}><span>Easy</span><small>E</small></button></div></div> : <button className="button button-dark reveal-button" onClick={() => setFlipped(true)}>Reveal answer <ArrowDown size={15} /></button>}<button className="round-control" onClick={nextCard} aria-label="Next card"><ArrowRight /></button></div>
            </> : <div className="empty-state flash-empty"><span className="empty-illustration"><LibraryBig /></span><h3>This deck is ready to be made.</h3><p>Ask Puter to create an original deck for <b>{selectedSubject.title}</b> · {topic}. Generated cards are study aids, so check them against your official specification.</p><button className="button button-dark" onClick={generateCards} disabled={aiBusy}>{aiBusy ? 'Making your cards…' : <><Sparkles size={16} /> Create flashcards with Puter</>}</button><button className="text-button" onClick={() => go('course')}>Open course map <ArrowRight size={14} /></button></div>}
          </section><p className="keyboard-note"><Command size={14} /> Space to flip <span>·</span> ← → to move <span>·</span> A / G / E to review</p>
        </>}

        {tab === 'quiz' && <>
          <section className="page-intro compact-intro"><div className="eyebrow">LOW-STAKES PRACTICE <span className="eyebrow-line" /></div><h1>Check what<br /><em>stuck.</em></h1><p>Quick retrieval practice with a useful explanation after every answer.</p></section>
          <section className="quiz-context panel">{selectContext()}<div className="quiz-topic"><span>Topic focus</span><select value={topic} onChange={(event) => setTopic(event.target.value)}>{selectedSubject.topics.map((item) => <option key={item}>{item}</option>)}</select></div><button className="button button-lilac" onClick={generateQuiz} disabled={aiBusy}><Sparkles size={16} /> {aiBusy ? 'Building a quiz…' : 'Create new AI quiz'}</button></section>
          {!activeQuiz.length ? <div className="empty-state quiz-empty"><FileQuestion /><h3>Choose a subject and make a fresh quiz.</h3><p>Built-in starter questions are available for core subjects; Puter can draft an original quiz for other topics.</p><button className="button button-dark" onClick={generateQuiz} disabled={aiBusy}>Create a quiz <Sparkles size={15} /></button></div> : quizDone ? <section className="quiz-result panel"><span className="eyebrow">SESSION COMPLETE</span><div className="result-score">{quizScore}<span> / {activeQuiz.length}</span></div><h2>{quizScore === activeQuiz.length ? 'A clean sweep.' : 'Good practice.'}</h2><p>Every answer is information. Review what felt uncertain, then have another go later.</p><button className="button button-dark" onClick={() => startQuiz(activeQuiz)}><RotateCcw size={15} /> Try again</button><button className="text-button" onClick={() => go('flashcards')}>Review flashcards <ArrowRight size={14} /></button></section> : <section className="quiz-card panel"><div className="quiz-progress-top"><span className="eyebrow">QUESTION {String(quizIndex + 1).padStart(2, '0')} <span>OF {String(activeQuiz.length).padStart(2, '0')}</span></span><div className="quiz-progress-track"><i style={{ width: `${((quizIndex + 1) / activeQuiz.length) * 100}%` }} /></div></div><span className="topic-chip">{currentQuestion.topic || topic}</span><h2>{currentQuestion.question}</h2><div className="answer-options">{currentQuestion.options.map((option, index) => <button key={`${currentQuestion.id}-${index}`} onClick={() => quizChoice === null && setQuizChoice(index)} className={`answer-option ${quizChoice === index ? (index === currentQuestion.answerIndex ? 'correct' : 'incorrect') : ''} ${quizChoice !== null && index === currentQuestion.answerIndex ? 'show-correct' : ''}`}><span>{String.fromCharCode(65 + index)}</span>{option}{quizChoice !== null && index === currentQuestion.answerIndex && <Check size={17} />}</button>)}</div>{quizChoice !== null && <div className={`quiz-explanation ${quizChoice === currentQuestion.answerIndex ? 'is-correct' : 'is-wrong'}`}><strong>{quizChoice === currentQuestion.answerIndex ? 'That’s right.' : 'Not quite — here’s why.'}</strong><p>{currentQuestion.explanation}</p></div>}<div className="quiz-bottom"><span><ShieldCheck size={15} /> Original revision practice</span><button className="button button-dark" disabled={quizChoice === null} onClick={advanceQuiz}>{quizIndex + 1 === activeQuiz.length ? 'See results' : 'Next question'} <ArrowRight size={15} /></button></div></section>}
          <p className="fine-print centered">Some built-in questions are original TMP Study practice. AI-generated questions are not official exam-board material and may need checking.</p>
        </>}

        {tab === 'coursework' && <>
          <section className="page-intro"><div className="eyebrow">PROJECTS · NEA · COURSEWORK <span className="eyebrow-line" /></div><h1>Make the work<br /><em>your own.</em></h1><p>Organise a project, practise your planning, and keep the assessment rules for your exact board in view.</p></section>
          <div className="coursework-grid"><section className="panel coursework-panel"><span className="eyebrow">A COURSEWORK WORKFLOW</span><h2>Move from brief<br />to reflection.</h2><div className="coursework-steps">{[['01','Read the brief','Highlight deliverables, constraints and the assessment objectives.'],['02','Plan the evidence','Map what you will create, collect or test to each objective.'],['03','Keep a process log','Record decisions, trials, feedback and changes as they happen.'],['04','Review the criteria','Use your teacher’s board-specific rubric; do not rely on a generic checklist.']].map(([number, title, detail]) => <div className="coursework-step" key={number}><span>{number}</span><div><strong>{title}</strong><p>{detail}</p></div></div>)}</div><button className="button button-dark" onClick={() => { setAiQuestion(`Help me make a planning checklist for my ${selectedSubject.title} coursework. Do not write assessed work for me. Ask what the project brief is and help me map my own evidence to criteria.`); go('ai'); }}>Plan with the study assistant <Sparkles size={15} /></button></section><aside className="coursework-right"><div className="panel rule-card"><ShieldCheck /><span className="eyebrow">ASSESSMENT RULES</span><h3>Check the rules<br />before you submit.</h3><p>NEA, coursework, practical and placement requirements differ by course, centre and exam series.</p><a href={selectedBoard.specUrl} target="_blank" rel="noreferrer">Open {selectedBoard.name} guidance <ArrowUpRight size={14} /></a></div><div className="panel coursework-note"><span className="note-sticker">A NOTE</span><p>TMP Study can help you plan and understand. Your submitted work should be your own and follow your centre’s rules on AI assistance.</p><a href="mailto:support@tmp-inc.uk">Ask us a question</a></div></aside></div>
        </>}

        {tab === 'ai' && <>
          <section className="page-intro ai-intro"><div className="eyebrow">PUTER-POWERED · YOU’RE IN CONTROL <span className="eyebrow-line" /></div><h1>Let’s make it<br /><em>make sense.</em></h1><p>Your study companion can explain a topic, give you a fresh angle, or generate original practice. AI can be wrong—always check exam-specific details.</p></section>
          <div className="ai-context-card">{selectContext()}<div className="ai-current-topic"><span>Current topic</span><select value={topic} onChange={(event) => setTopic(event.target.value)}>{selectedSubject.topics.map((item) => <option key={item}>{item}</option>)}</select></div></div>
          <section className="ai-workspace"><div className="ai-prompt-column"><span className="eyebrow">TRY A PROMPT</span><button onClick={() => askAssistant(`Explain ${topic} in ${selectedSubject.title} in simple steps, then ask me three retrieval questions.`)}><span className="prompt-icon"><Brain /></span><span><b>Explain a tricky topic</b><small>One clear explanation, three recall questions.</small></span><ArrowRight size={16} /></button><button onClick={() => { generateCards(); }}><span className="prompt-icon"><Layers3 /></span><span><b>Make a flashcard deck</b><small>Fresh cards for {topic.toLowerCase()}.</small></span><ArrowRight size={16} /></button><button onClick={() => createMock()}><span className="prompt-icon"><FileQuestion /></span><span><b>Build a full mock test</b><small>10 original questions, marks and worked answers.</small></span><ArrowRight size={16} /></button><div className="ai-safety-note"><ShieldCheck size={17} /><p>Your question is sent to Puter to generate a response. Don’t enter personal details. Generated work is a study aid, not verified board content.</p></div></div><div className="ai-chat-column"><div className="chat-header"><span className="ai-avatar"><Sparkles size={17} /></span><div><b>TMP Study assistant</b><small>Powered by Puter AI · optional</small></div><span className="online-light" /></div><div className="chat-body">{aiOutput ? <div className="assistant-response"><span className="response-label">STUDY RESPONSE · AI GENERATED</span><AssistantMarkdown text={aiOutput} /><p className="response-footnote">Check facts and course-specific rules against your current official specification.</p></div> : <div className="chat-empty"><span className="chat-empty-mark"><Sparkles /></span><h3>What are you working on?</h3><p>Ask for an explanation, a revision plan or an original practice question. Your qualification and subject context are included.</p></div>}{aiBusy && <div className="typing-indicator"><i /><i /><i /><span>Putting together your study response…</span></div>}</div><div className="chat-composer"><textarea value={aiQuestion} onChange={(event) => setAiQuestion(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); askAssistant(); } }} placeholder="Ask about a topic, method, or revision plan…" rows={3} aria-label="Ask the study assistant" /><div><span>Enter to send · Shift + Enter for a new line</span><button className="send-button" onClick={() => askAssistant()} disabled={aiBusy || !aiQuestion.trim()} aria-label="Send question"><ArrowUpRight size={19} /></button></div></div></div></section>
        </>}

        {tab === 'account' && <>
          <section className="page-intro"><div className="eyebrow">YOUR STUDY DATA <span className="eyebrow-line" /></div><h1>Make it yours.<br /><em>Keep it safe.</em></h1><p>Study without an account on this device, or connect Supabase to sign in and sync your private progress.</p></section>
          <section className="account-layout"><div className="panel account-panel"><div className="account-card-head"><span className="account-icon"><GraduationCap /></span><div><span className="eyebrow">STUDENT ACCOUNT</span><h2>{user ? 'You’re signed in.' : 'Pick up anywhere.'}</h2></div></div>{user ? <div className="signed-in-view"><div className="signed-user"><span className="account-dot signed-in" /><div><b>{user.email}</b><small>Synced through your Supabase project</small></div></div><div className="sync-info"><CheckCircle2 size={17} /> Your sign-in is handled by Supabase Auth. Row-level security is required for private progress syncing.</div><button className="button button-dark" onClick={handleSignOut}><LogOut size={15} /> Sign out</button></div> : <><div className="auth-tabs"><button className={authMode === 'sign-in' ? 'active' : ''} onClick={() => setAuthMode('sign-in')}>Sign in</button><button className={authMode === 'sign-up' ? 'active' : ''} onClick={() => setAuthMode('sign-up')}>Create account</button></div>{!hasSupabaseConfig() && <div className="configuration-prompt"><CircleHelp /><div><b>Connect your Supabase project first.</b><p>Use your project URL and publishable key. Never paste a secret or service-role key.</p></div></div>}<label className="form-label">Email address<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" autoComplete="email" /></label><label className="form-label">Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 6 characters" autoComplete={authMode === 'sign-in' ? 'current-password' : 'new-password'} /></label><button className="button button-dark auth-submit" onClick={handleAuth} disabled={authBusy || !hasSupabaseConfig() || !email || password.length < 6}>{authBusy ? 'Working…' : authMode === 'sign-in' ? <><LogIn size={16} /> Sign in</> : <>Create free account <ArrowRight size={15} /></>}</button><p className="fine-print">Your authentication and cloud progress are stored in your Supabase project. TMP Study never needs your database secret key.</p></>}</div>
          <div className="account-side"><div className="panel local-progress-card"><span className="eyebrow">THIS DEVICE</span><div className="device-stats"><div><strong>{progress.cardsReviewed}</strong><small>cards reviewed</small></div><div><strong>{progress.quizAttempts}</strong><small>quiz attempts</small></div></div><p>{user ? 'Your cloud account keeps your study progress private to your sign-in.' : 'Without sign-in, study progress stays in local browser storage on this device.'}</p></div><div className="panel supabase-setup"><div className="panel-top"><span className="eyebrow">SUPABASE CONNECTION</span><span className={`connection-pill ${hasSupabaseConfig() ? 'connected' : ''}`}><i />{hasSupabaseConfig() ? 'Configured' : 'Not set up'}</span></div><details className="setup-details" open={!hasSupabaseConfig()}><summary>{hasSupabaseConfig() ? 'Update project settings' : 'Connect your project'}</summary><p>Paste your project URL and <b>publishable</b> key from Supabase → Connect. The key is public by design and must be protected with Row Level Security.</p><label className="form-label">Project URL<input type="url" value={configUrl} onChange={(event) => setConfigUrl(event.target.value)} placeholder="https://your-project.supabase.co" /></label><label className="form-label">Publishable key<div className="key-input"><input type={showKey ? 'text' : 'password'} value={configKey} onChange={(event) => setConfigKey(event.target.value)} placeholder="sb_publishable_…" autoComplete="off" /><button onClick={() => setShowKey((value) => !value)}>{showKey ? 'Hide' : 'Show'}</button></div></label><button className="button button-lilac full-button" onClick={saveDatabaseSettings}>Save on this device <Check size={15} /></button><button className="text-button danger-text" onClick={() => { localStorage.removeItem('tmp-study:supabase-public-config:v1'); setConfigUrl(''); setConfigKey(''); setAuthTick((value) => value + 1); notify('Saved browser connection removed.'); }}>Remove saved configuration</button></details><div className="sql-setup"><div><b>One-time database setup</b><p>Run the user-owned progress-table SQL in Supabase SQL Editor to enable cloud sync.</p></div><button className="icon-button" onClick={copySql} aria-label="Copy SQL"><Copy size={16} /></button></div><button className="text-button" onClick={() => setShowSql((value) => !value)}>{showSql ? 'Hide setup SQL' : 'View setup SQL'} <ChevronDown size={14} /></button>{showSql && <pre className="sql-block">{SETUP_SQL}</pre>}</div></div></section>
        </>}
      </div>
      <footer className="site-footer"><div><TMPMark small /><span>Small steps, real progress.</span></div><span>Free to study · <a href="mailto:support@tmp-inc.uk">support@tmp-inc.uk</a></span><span>Original revision support, not an exam-board publication.</span></footer>
    </main>
    {toast && <div className="toast-message" role="status"><CheckCircle2 size={17} />{toast}</div>}
    {navOpen && <button className="mobile-overlay" onClick={() => setNavOpen(false)} aria-label="Close menu" />}
  </div>;
}

export default App;
