import type { Flashcard, Question } from '../study';
import { courseBankKey, sameCourseIdentity, type CourseIdentity } from '../course-identity';
import { COURSE_PACKS } from '../course-roster';

export type BankIndexEntry = CourseIdentity & {
  key: string;
  file: string;
  status: 'validated' | 'partial';
};

type BankIndex = { version: 2; banks: BankIndexEntry[] };

export type PublicCourseBank = CourseIdentity & {
  version: 2;
  key: string;
  status: 'validated' | 'partial';
  courseName: string;
  courseCode: string;
  officialSpecUrl: string;
  topics: string[];
  sources: { title: string; url: string }[];
  flashcards: (Flashcard & { track?: string; trackId?: string; scienceRoute?: string; tier?: string })[];
  questions: (Question & { track?: string; trackId?: string; scienceRoute?: string; tier?: string })[];
};

const CONTENT_ROOT = `${import.meta.env.BASE_URL}content-banks/`;
let indexRequest: Promise<BankIndex | null> | undefined;
const packRequests = new Map<string, Promise<PublicCourseBank | null>>();

function isValidPack(pack: PublicCourseBank, roster: (typeof COURSE_PACKS)[number]): boolean {
  if (!pack.topics.length) return false;
  const topicOrder = new Map(roster.topics.map((topic, index) => [topic, index]));
  if (pack.topics.some((topic) => !topicOrder.has(topic))) return false;
  if (pack.topics.some((topic, index) => index > 0 && topicOrder.get(topic)! <= topicOrder.get(pack.topics[index - 1])!)) return false;
  if (pack.status === 'validated' && (pack.topics.length !== roster.topics.length || pack.topics.some((topic, index) => topic !== roster.topics[index]))) return false;
  if (!pack.sources.length || pack.sources.some((source) => !source.title?.trim() || !/^https:\/\//i.test(source.url))) return false;
  const topicSet = new Set(pack.topics);
  const cardCounts = new Map<string, number>(pack.topics.map((topic) => [topic, 0]));
  const questionCounts = new Map<string, number>(pack.topics.map((topic) => [topic, 0]));
  for (const card of pack.flashcards) {
    if (!card.id?.trim() || !card.front?.trim() || !card.back?.trim() || !card.topic || !topicSet.has(card.topic)) return false;
    cardCounts.set(card.topic, (cardCounts.get(card.topic) || 0) + 1);
  }
  for (const question of pack.questions) {
    if (!question.id?.trim() || !question.question?.trim() || !question.topic || !topicSet.has(question.topic)
      || !Array.isArray(question.options) || question.options.length < 2
      || !Number.isInteger(question.answerIndex) || question.answerIndex < 0 || question.answerIndex >= question.options.length
      || !question.explanation?.trim()) return false;
    questionCounts.set(question.topic, (questionCounts.get(question.topic) || 0) + 1);
  }
  return pack.topics.every((topic) => pack.status === 'validated'
    ? cardCounts.get(topic) === 50 && questionCounts.get(topic) === 54
    : (cardCounts.get(topic)! > 0 || questionCounts.get(topic)! > 0));
}

async function fetchBankIndex(): Promise<BankIndex | null> {
  if (!indexRequest) {
    indexRequest = fetch(`${CONTENT_ROOT}index.json`, { cache: 'no-cache' })
      .then(async (response) => {
        if (!response.ok) return null;
        const index = await response.json() as BankIndex;
        return index?.version === 2 && Array.isArray(index.banks) ? index : null;
      })
      .catch(() => null);
  }
  return indexRequest;
}

export function loadCourseBank(identity: CourseIdentity): Promise<PublicCourseBank | null> {
  const key = courseBankKey(identity);
  const cacheKey = `${key}:${identity.scienceRoute}:${identity.tier}`;
  const cached = packRequests.get(cacheKey);
  if (cached) return cached;

  const request = (async () => {
    const index = await fetchBankIndex();
    const entry = index?.banks.find((bank) => bank.key === key && (bank.status === 'validated' || bank.status === 'partial') && sameCourseIdentity(bank, identity));
    const roster = COURSE_PACKS.find((pack) => pack.key === key && sameCourseIdentity(pack, identity));
    if (!roster) return null;
    if (!entry || !/^[a-z0-9-]+\.json$/i.test(entry.file)) return null;
    const response = await fetch(`${CONTENT_ROOT}${entry.file}`, { cache: 'force-cache' });
    if (!response.ok) return null;
    const pack = await response.json() as PublicCourseBank;
    if (pack.version !== 2 || pack.status !== entry.status || pack.key !== key || !sameCourseIdentity(pack, identity)) return null;
    if (!Array.isArray(pack.flashcards) || !Array.isArray(pack.questions) || !Array.isArray(pack.topics) || !Array.isArray(pack.sources)) return null;
    if (!isValidPack(pack, roster)) return null;
    return pack;
  })().catch(() => null);

  packRequests.set(cacheKey, request);
  return request;
}
