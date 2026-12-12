// On-device AI using WebLLM: no API key or account. Needs WebGPU and a large first download.
const LIB = 'https://cdn.jsdelivr.net/npm/@mlc-ai/web-llm@0.2.79/+esm';
const MODEL = 'Qwen2.5-1.5B-Instruct-q4f16_1-MLC';
const KEY = 'tmp-study-ai-mode';

type Engine = { chat: { completions: { create: (request: object) => Promise<{ choices: { message: { content?: string } }[] }> } } };
let engine: Promise<Engine> | null = null;
let queue: Promise<unknown> = Promise.resolve();

export const localSupported = () => 'gpu' in navigator;

export function useLocalAi(): boolean {
  if (!localSupported()) return false;
  try {
    const saved = localStorage.getItem(KEY);
    if (saved) return saved === 'device';
  } catch { /* storage blocked */ }
  return !/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
}

export function setAiMode(mode: 'device' | 'puter') {
  try { localStorage.setItem(KEY, mode); } catch { /* storage blocked */ }
}

export async function askLocal(prompt: string, maxTokens: number, progress: (text: string) => void): Promise<string> {
  if (maxTokens >= 4000) throw new Error('This job (such as a mock paper or marking) is too big for on-device AI. On the AI page, choose Puter, then try again.');
  const run = queue.then(async () => {
    progress('Loading on-device AI (the first time is a download of about 1 GB)…');
    engine ??= import(/* @vite-ignore */ LIB).then((lib) => lib.CreateMLCEngine(MODEL, { initProgressCallback: (p: { text: string }) => progress(p.text) }) as Promise<Engine>);
    const ready = await engine.catch((error) => { engine = null; throw error; });
    progress('Thinking on your device…');
    const reply = await ready.chat.completions.create({ messages: [{ role: 'user', content: prompt }], temperature: 0.35, max_tokens: maxTokens });
    const text = reply.choices[0]?.message.content?.trim();
    if (!text) throw new Error('The on-device AI returned no text. Please try again.');
    return text;
  });
  queue = run.catch(() => undefined);
  return run;
}
