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

export async function createPracticeQuiz(context: { level: string; subject: string; board: string; courseVariantId?: string; scienceRoute?: string; tier?: string; trackId?: string; track?: string; topic: string; count?: number }): Promise<GeneratedQuestion[]> {
  const count = context.count || 5;
  const prompt = `You are creating original revision practice for TMP Study. Do not copy or imitate a published exam paper. Treat the exact selected course context below as authoritative; never carry forward any previous subject, board, route, tier, variant or topic. Context: qualification ${context.level}; subject ${context.subject}; exam board ${context.board}; course variant ${context.courseVariantId || 'not specified'}; science route ${context.scienceRoute || 'not applicable'}; tier ${context.tier || 'not applicable'}; track ID ${context.trackId || context.track || 'default'}; topic ${context.topic || 'a suitable core topic'}; create exactly ${count} multiple-choice questions, and set every question's topic field to exactly "${context.topic}". Use short, readable stems and plausible distractors; keep the level appropriate, use precise units/terms, and avoid facts that depend on an unprovided set text. Explanations must show why the correct choice is right without claiming unsupported board-specific rules. Return only valid JSON in this schema: {"questions":[{"question":"...","options":["...","...","...","..."],"answerIndex":0,"explanation":"...","topic":"${context.topic}"}]}. answerIndex must be 0, 1, 2 or 3. These are original non-official questions, not a live examination.`;
  const text = await askPuter(prompt);
  const jsonText = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  const start = jsonText.indexOf('{');
  const end = jsonText.lastIndexOf('}');
  if (start < 0 || end < start) throw new Error('The AI response was not valid quiz data. Please try again.');
  const parsed = JSON.parse(jsonText.slice(start, end + 1)) as { questions?: GeneratedQuestion[] };
  if (!Array.isArray(parsed.questions)) throw new Error('The AI response did not contain quiz questions. Please try again.');
  const validQuestions = parsed.questions.filter((q) => typeof q.question === 'string' && q.question.trim() && Array.isArray(q.options) && q.options.length === 4 && q.options.every((option) => typeof option === 'string' && option.trim()) && new Set(q.options.map((option) => option.trim().toLowerCase())).size === q.options.length && Number.isInteger(q.answerIndex) && q.answerIndex >= 0 && q.answerIndex < q.options.length && typeof q.explanation === 'string' && q.explanation.trim());
  if (validQuestions.length < count) throw new Error(`The AI returned ${validQuestions.length} valid questions; ${count} were requested. Please try again.`);
  return validQuestions.slice(0, count).map((question) => ({ ...question, topic: context.topic }));
}

export async function createPracticeCards(context: { level: string; subject: string; board: string; courseVariantId?: string; scienceRoute?: string; tier?: string; trackId?: string; track?: string; topic: string }): Promise<{ front: string; back: string; topic?: string }[]> {
  const prompt = `Create exactly 8 original revision flashcards for TMP Study. Do not copy a published course resource. Treat the exact selected course context below as authoritative; never carry forward any previous subject, board, route, tier, variant or topic. Context: qualification ${context.level}; subject ${context.subject}; exam board ${context.board}; course variant ${context.courseVariantId || 'not specified'}; science route ${context.scienceRoute || 'not applicable'}; tier ${context.tier || 'not applicable'}; track ID ${context.trackId || context.track || 'default'}; topic ${context.topic || 'a suitable introductory topic'}. Set every card's topic field to exactly "${context.topic}". Keep each answer concise, self-contained and suitable for active recall; use one fact or process per card and avoid near-duplicates within this set. Return only valid JSON: {"cards":[{"front":"...","back":"...","topic":"${context.topic}"}]}. These are AI-generated study aids, not official board content; avoid unsupported exam-board-specific claims.`;
  const text = await askPuter(prompt);
  const jsonText = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  const start = jsonText.indexOf('{');
  const end = jsonText.lastIndexOf('}');
  if (start < 0 || end < start) throw new Error('The AI response was not valid flashcard data. Please try again.');
  const parsed = JSON.parse(jsonText.slice(start, end + 1)) as { cards?: { front: string; back: string; topic?: string }[] };
  if (!Array.isArray(parsed.cards)) throw new Error('The AI response did not contain flashcards. Please try again.');
  const validCards = parsed.cards.filter((card) => typeof card.front === 'string' && card.front.trim() && typeof card.back === 'string' && card.back.trim());
  if (validCards.length < 8) throw new Error(`The AI returned ${validCards.length} valid flashcards; 8 were requested. Please try again.`);
  return validCards.slice(0, 8).map((card) => ({ ...card, topic: context.topic }));
}
