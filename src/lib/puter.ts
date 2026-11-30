export type GeneratedQuestion = {
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
  topic?: string;
};

type PuterReply = { message?: { content?: string | { text?: string }[] }; text?: string };
type PuterApi = { ai: { chat: (prompt: string, options?: Record<string, unknown>) => Promise<PuterReply | string> } };
declare global { interface Window { puter?: PuterApi } }

export function puterReady(): boolean { return Boolean(window.puter?.ai?.chat); }

function extractText(reply: PuterReply | string): string {
  if (typeof reply === 'string') return reply;
  const content = reply.message?.content;
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) return content.map((part) => part.text || '').join('\n');
  return reply.text || 'The study assistant returned no text. Please try again.';
}

export async function askPuter(prompt: string): Promise<string> {
  if (!puterReady()) throw new Error('Puter AI is still loading. Check your connection, then try again.');
  const reply = await window.puter!.ai.chat(prompt, { temperature: 0.35, max_tokens: 1800 });
  return extractText(reply);
}

export async function createPracticeQuiz(context: { level: string; subject: string; board: string; track?: string; topic: string; count?: number }): Promise<GeneratedQuestion[]> {
  const count = context.count || 5;
  const prompt = `You are creating original revision practice for TMP Study. Do not copy or imitate a published exam paper. Context: qualification ${context.level}; subject ${context.subject}; exam board ${context.board}; tier or track ${context.track || 'not specified'}; topic ${context.topic || 'a suitable core topic'}; create exactly ${count} multiple-choice questions. Keep the level plausible, use precise units/terms, and avoid facts that depend on an unprovided set text. Return only valid JSON in this schema: {"questions":[{"question":"...","options":["...","...","...","..."],"answerIndex":0,"explanation":"...","topic":"..."}]}. answerIndex must be 0, 1, 2 or 3. These are original non-official questions, not a live examination.`;
  const text = await askPuter(prompt);
  const jsonText = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  const start = jsonText.indexOf('{');
  const end = jsonText.lastIndexOf('}');
  if (start < 0 || end < start) throw new Error('The AI response was not valid quiz data. Please try again.');
  const parsed = JSON.parse(jsonText.slice(start, end + 1)) as { questions?: GeneratedQuestion[] };
  if (!Array.isArray(parsed.questions) || parsed.questions.length === 0) throw new Error('The AI response did not contain quiz questions. Please try again.');
  return parsed.questions.filter((q) => typeof q.question === 'string' && Array.isArray(q.options) && q.options.length >= 2 && q.options.every((option) => typeof option === 'string') && Number.isInteger(q.answerIndex) && q.answerIndex >= 0 && q.answerIndex < q.options.length && typeof q.explanation === 'string').map((q) => ({ ...q, topic: q.topic || context.topic }));
}

export async function createPracticeCards(context: { level: string; subject: string; board: string; track?: string; topic: string }): Promise<{ front: string; back: string; topic?: string }[]> {
  const prompt = `Create 8 original revision flashcards for TMP Study. Do not copy a published course resource. Context: qualification ${context.level}; subject ${context.subject}; exam board ${context.board}; tier or track ${context.track || 'not specified'}; topic ${context.topic || 'a suitable introductory topic'}. Keep each answer concise and correct at this level. Return only valid JSON: {"cards":[{"front":"...","back":"...","topic":"..."}]}. These are AI-generated study aids, not official board content; avoid unsupported exam-board-specific claims.`;
  const text = await askPuter(prompt);
  const jsonText = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  const start = jsonText.indexOf('{');
  const end = jsonText.lastIndexOf('}');
  if (start < 0 || end < start) throw new Error('The AI response was not valid flashcard data. Please try again.');
  const parsed = JSON.parse(jsonText.slice(start, end + 1)) as { cards?: { front: string; back: string; topic?: string }[] };
  if (!Array.isArray(parsed.cards)) throw new Error('The AI response did not contain flashcards. Please try again.');
  return parsed.cards.filter((card) => typeof card.front === 'string' && card.front.trim() && typeof card.back === 'string' && card.back.trim());
}
