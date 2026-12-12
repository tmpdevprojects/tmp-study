import type { ScopedFlashcard, ScopedQuestion } from '../bank/types';

const scope = { subjectId: 'mathematics', qualification: 'GCSE', board: 'aqa' } as const;
const cards: ScopedFlashcard[] = [];
const questions: ScopedQuestion[] = [];

function affine(a: number, b: number, variable = 'x'): string {
  const first = a === 0 ? '' : a === 1 ? variable : a === -1 ? `−${variable}` : `${a < 0 ? '−' : ''}${Math.abs(a)}${variable}`;
  if (b === 0) return first || '0';
  if (!first) return `${b}`;
  return `${first}${b < 0 ? ' − ' : ' + '}${Math.abs(b)}`;
}

function signedTerm(value: number, variable: string): string {
  if (value === 0) return '';
  const magnitude = Math.abs(value);
  const term = variable && magnitude === 1 ? variable : `${magnitude}${variable}`;
  return `${value < 0 ? ' − ' : ' + '}${term}`;
}

function monicQuadratic(xCoefficient: number, constant: number): string {
  return `x²${signedTerm(xCoefficient, 'x')}${signedTerm(constant, '')}`;
}

function quadraticSequence(a: number, b: number, c: number): string {
  const lead = a === 1 ? 'n²' : `${a}n²`;
  return `${lead}${signedTerm(b, 'n')}${signedTerm(c, '')}`;
}

function addCard(id: string, track: 'Foundation' | 'Higher', tag: string, front: string, back: string) {
  cards.push({ ...scope, id, topic: 'Algebra', track, tag, front, back });
}

function nearbyChoices(correct: string): string[] {
  const choices: string[] = [];
  const matches = [...correct.matchAll(/[−-]?\d+/g)];
  for (const match of matches) {
    const original = match[0];
    const value = Number(original.replace('−', '-'));
    for (const delta of [1, -1, 2, -2]) {
      choices.push(correct.replace(original, String(value + delta).replace('-', '−')));
    }
  }
  return choices;
}

function fourChoices(correct: string, candidates: string[]): string[] {
  const result = [correct];
  for (const candidate of [...candidates, ...nearbyChoices(correct)]) {
    if (!result.includes(candidate)) result.push(candidate);
    if (result.length === 4) break;
  }
  let fallback = 1;
  while (result.length < 4) {
    const candidate = `Not ${correct} (${fallback++})`;
    if (!result.includes(candidate)) result.push(candidate);
  }
  return result;
}

function addQuestion(id: string, track: 'Foundation' | 'Higher', question: string, answer: string, distractors: string[], explanation: string) {
  questions.push({
    ...scope,
    id,
    topic: 'Algebra',
    track,
    question,
    options: fourChoices(answer, distractors),
    answerIndex: 0,
    explanation,
  });
}

const coprimePairs: Array<[number, number]> = [[2, 3], [3, 2], [3, 4], [4, 3], [5, 2], [5, 3], [5, 4], [7, 2], [7, 3]];
const factorPairs: Array<[number, number]> = [[2, 3], [2, 5], [2, 7], [3, 5], [3, 7], [4, 7], [4, 9], [5, 8], [5, 11]];

for (let i = 1; i <= 90; i += 1) {
  const id = String(i).padStart(3, '0');
  const category = Math.floor((i - 1) / 15);

  if (category === 0) {
    const p = (i % 5) + 2;
    const q = (i % 4) + 1;
    const a = i + 2;
    const b = -((i % 9) + 1);
    const value = p * a - q * b;
    addCard(`aqa-gcse-maths-alg-f-extra-${id}`, 'Foundation', 'Foundation · substitution', `Evaluate ${p}a − ${q}b when a = ${a} and b = ${b}.`, `${p}(${a}) − ${q}(${b}) = ${value}.`);
  } else if (category === 1) {
    const a = (i % 8) + 2;
    const b = (i % 6) + 1;
    const c = (i % 7) + 3;
    const d = (i % 4) + 1;
    addCard(`aqa-gcse-maths-alg-f-extra-${id}`, 'Foundation', 'Foundation · simplifying', `Simplify ${a}x + ${c} + ${b}x − ${d}.`, `${a}x + ${b}x = ${a + b}x and ${c} − ${d} = ${c - d}, so the result is ${affine(a + b, c - d)}.`);
  } else if (category === 2) {
    const k = (i % 7) + 2;
    const c = (i % 11) + 1;
    const sign = i % 2 === 0 ? 1 : -1;
    addCard(`aqa-gcse-maths-alg-f-extra-${id}`, 'Foundation', 'Foundation · expanding', `Expand ${k}(x ${sign < 0 ? '−' : '+'} ${c}).`, `Multiply each term by ${k}: ${affine(k, sign * k * c)}.`);
  } else if (category === 3) {
    const [a, b] = coprimePairs[i % coprimePairs.length];
    const k = (i % 7) + 2;
    addCard(`aqa-gcse-maths-alg-f-extra-${id}`, 'Foundation', 'Foundation · factorising', `Factorise ${k * a}x + ${k * b}.`, `The greatest common factor is ${k}: ${k * a}x + ${k * b} = ${k}(${affine(a, b)}).`);
  } else if (category === 4) {
    const a = (i % 8) + 2;
    const x = i + 1;
    const b = (i % 11) - 5;
    const total = a * x + b;
    addCard(`aqa-gcse-maths-alg-f-extra-${id}`, 'Foundation', 'Foundation · equations', `Solve ${affine(a, b)} = ${total}.`, `Subtract ${b} from both sides to get ${a}x = ${a * x}; divide by ${a}: x = ${x}.`);
  } else {
    const m = (i % 6) + 2;
    const boundary = i + 1;
    const c = (i % 9) - 4;
    const limit = m * boundary + c;
    addCard(`aqa-gcse-maths-alg-f-extra-${id}`, 'Foundation', 'Foundation · inequalities', `Solve ${affine(m, c)} ≤ ${limit}.`, `Subtract ${c} from both sides, then divide by the positive number ${m}. The solution is x ≤ ${boundary}.`);
  }
}

for (let i = 1; i <= 100; i += 1) {
  const id = String(i + 90).padStart(3, '0');
  const slot = ((i - 1) % 10) + 1;
  const band = Math.floor((i - 1) / 10) + 1;

  if (slot === 1) {
    const difference = slot + 1;
    const constant = band - 6;
    const terms = Array.from({ length: 4 }, (_, index) => difference * (index + 1) + constant);
    addCard(`aqa-gcse-maths-alg-f-extra-${id}`, 'Foundation', 'Foundation · sequences', `Find the nth term of ${terms.join(', ')}, …`, `The common difference is ${difference}; start with ${difference}n. The first term fixes the constant at ${constant}, so the nth term is ${affine(difference, constant, 'n')}.`);
  } else if (slot === 2) {
    const p = slot + 1;
    const q = band;
    const a = band * 10 + slot;
    const b = -slot;
    const value = p * a - q * b;
    addCard(`aqa-gcse-maths-alg-f-extra-${id}`, 'Foundation', 'Foundation · substitution', `Evaluate ${p}a − ${q}b when a = ${a} and b = ${b}.`, `${p}(${a}) − ${q}(${b}) = ${value}.`);
  } else if (slot === 3) {
    const k = slot + 1;
    const c = band + 12;
    const sign = band % 2 === 0 ? -1 : 1;
    addCard(`aqa-gcse-maths-alg-f-extra-${id}`, 'Foundation', 'Foundation · expanding', `Expand ${k}(x ${sign < 0 ? '−' : '+'} ${c}).`, `Multiply each term by ${k}: ${affine(k, sign * k * c)}.`);
  } else if (slot === 4) {
    const a = slot + 1;
    const x = band * 10 + slot;
    const b = band - 5;
    addCard(`aqa-gcse-maths-alg-f-extra-${id}`, 'Foundation', 'Foundation · equations', `Solve ${affine(a, b)} = ${a * x + b}.`, `Undo the constant term, then divide by ${a}; x = ${x}.`);
  } else if (slot === 5) {
    const k = band * 10 + slot;
    addCard(`aqa-gcse-maths-alg-f-extra-${id}`, 'Foundation', 'Foundation · factorising', `Factorise ${2 * k}x + ${5 * k} fully.`, `The highest common factor is ${k}: ${2 * k}x + ${5 * k} = ${k}(2x + 5).`);
  } else if (slot === 6) {
    const m = slot + 1;
    const boundary = band * 10 + slot;
    const c = band - 5;
    const limit = m * boundary + c;
    addCard(`aqa-gcse-maths-alg-f-extra-${id}`, 'Foundation', 'Foundation · inequalities', `Solve ${affine(m, c)} ≤ ${limit}.`, `Undo the constant term and divide by the positive number ${m}; x ≤ ${boundary}.`);
  } else if (slot === 7) {
    const a = slot + 1;
    const b = band + 2;
    const c = band - slot;
    addCard(`aqa-gcse-maths-alg-f-extra-${id}`, 'Foundation', 'Foundation · simplifying', `Simplify ${a}x + ${b}x ${c < 0 ? '−' : '+'} ${Math.abs(c)}.`, `Combine like terms: ${a}x + ${b}x = ${a + b}x, so the expression is ${affine(a + b, c)}.`);
  } else if (slot === 8) {
    const length = band * 10 + slot;
    const width = slot + 1;
    const value = 2 * length + 3 * width;
    addCard(`aqa-gcse-maths-alg-f-extra-${id}`, 'Foundation', 'Foundation · formulae', `A perimeter formula is P = 2l + 3w. Find P when l = ${length} and w = ${width}.`, `P = 2(${length}) + 3(${width}) = ${value}.`);
  } else if (slot === 9) {
    const a = slot + 1;
    const b = band;
    const x = band * 10 + slot;
    addCard(`aqa-gcse-maths-alg-f-extra-${id}`, 'Foundation', 'Foundation · equations', `Solve ${a}(x + ${b}) = ${a * (x + b)}.`, `Divide both sides by ${a}, then subtract ${b}; x = ${x}.`);
  } else {
    const first = band * 10 + slot;
    const difference = slot + 1;
    const terms = Array.from({ length: 4 }, (_, index) => first + difference * index);
    addCard(`aqa-gcse-maths-alg-f-extra-${id}`, 'Foundation', 'Foundation · sequences', `Find the next term: ${terms.join(', ')}, …`, `Add the common difference ${difference}; the next term is ${first + difference * 4}.`);
  }
}

for (let i = 1; i <= 90; i += 1) {
  const id = String(i).padStart(3, '0');
  const category = (i - 1) % 10;

  if (category === 0) {
    const a = (i % 13) + 1;
    const b = (i % 8) + 2;
    addCard(`aqa-gcse-maths-alg-h-extra-${id}`, 'Higher', 'Higher · expanding', `Expand and simplify (x + ${a})(x + ${b}).`, `x² + ${a}x + ${b}x + ${a * b} = x² + ${a + b}x + ${a * b}.`);
  } else if (category === 1) {
    const [r, s] = factorPairs[Math.floor((i - 1) / 10)];
    addCard(`aqa-gcse-maths-alg-h-extra-${id}`, 'Higher', 'Higher · factorising quadratics', `Factorise ${monicQuadratic(r + s, r * s)}.`, `${monicQuadratic(r + s, r * s)} = (x + ${r})(x + ${s}).`);
  } else if (category === 2) {
    const r = (i % 9) + 1;
    const s = (i % 7) + 2;
    const equation = monicQuadratic(s - r, -r * s);
    addCard(`aqa-gcse-maths-alg-h-extra-${id}`, 'Higher', 'Higher · quadratic equations', `Solve ${equation} = 0.`, `Factorise as (x − ${r})(x + ${s}) = 0, so x = ${r} or x = −${s}.`);
  } else if (category === 3) {
    const x = i + 2;
    const y = (i % 11) + 1;
    const sum = x + y;
    const difference = 2 * x - y;
    addCard(`aqa-gcse-maths-alg-h-extra-${id}`, 'Higher', 'Higher · simultaneous equations', `Solve x + y = ${sum} and 2x − y = ${difference}.`, `Add the equations: 3x = ${sum + difference}, so x = ${x}. Substitute into x + y = ${sum}: y = ${y}.`);
  } else if (category === 4) {
    const gradient = (i % 7) + 1;
    const x1 = i;
    const y1 = 2 * i - 3;
    const step = (i % 5) + 1;
    const x2 = x1 + step;
    const y2 = y1 + gradient * step;
    addCard(`aqa-gcse-maths-alg-h-extra-${id}`, 'Higher', 'Higher · gradients', `Find the gradient between (${x1}, ${y1}) and (${x2}, ${y2}).`, `Gradient = (${y2} − (${y1})) ÷ (${x2} − ${x1}) = ${gradient * step} ÷ ${step} = ${gradient}.`);
  } else if (category === 5) {
    const gradient = (i % 9) - 4;
    const intercept = (i % 11) - 5;
    addCard(`aqa-gcse-maths-alg-h-extra-${id}`, 'Higher', 'Higher · straight lines', `Write the equation of a line with gradient ${gradient} and y-intercept ${intercept}.`, `Use y = mx + c with m = ${gradient} and c = ${intercept}: y = ${affine(gradient, intercept)}.`);
  } else if (category === 6) {
    const a = (i % 5) + 2;
    const b = (i % 7) - 3;
    const c = (i % 4) + 2;
    const d = (i % 9) - 4;
    const input = (i % 13) + 2;
    const inner = c * input + d;
    const value = a * inner + b;
    addCard(`aqa-gcse-maths-alg-h-extra-${id}`, 'Higher', 'Higher · functions', `If f(x) = ${affine(a, b)} and g(x) = ${affine(c, d)}, find f(g(${input})).`, `First g(${input}) = ${inner}. Then f(${inner}) = ${value}.`);
  } else if (category === 7) {
    const a = (i % 8) + 2;
    const b = (i % 13) - 6;
    const numerator = b < 0 ? `y + ${Math.abs(b)}` : `y − ${b}`;
    addCard(`aqa-gcse-maths-alg-h-extra-${id}`, 'Higher', 'Higher · rearranging formulae', `Rearrange y = ${affine(a, b)} to make x the subject.`, `Subtract ${b} from both sides and divide by ${a}: x = (${numerator}) ÷ ${a}.`);
  } else if (category === 8) {
    const k = (i % 7) + 2;
    const boundary = i + 1;
    const c = (i % 10) - 5;
    const rhs = -k * boundary + c;
    addCard(`aqa-gcse-maths-alg-h-extra-${id}`, 'Higher', 'Higher · inequalities', `Solve −${k}x${c < 0 ? ' − ' : ' + '}${Math.abs(c)} > ${rhs}.`, `Subtract ${c} from both sides, then divide by −${k}; reverse the inequality. The solution is x < ${boundary}.`);
  } else {
    const a = (i % 5) + 1;
    const b = (i % 7) - 3;
    const c = (i % 11) - 5;
    const n = (i % 8) + 4;
    const value = a * n * n + b * n + c;
    addCard(`aqa-gcse-maths-alg-h-extra-${id}`, 'Higher', 'Higher · quadratic sequences', `The nth term of a sequence is ${quadraticSequence(a, b, c)}. Find the ${n}th term.`, `Substitute n = ${n}: ${a}(${n})² ${b < 0 ? '−' : '+'} ${Math.abs(b)}(${n}) ${c < 0 ? '−' : '+'} ${Math.abs(c)} = ${value}.`);
  }
}

for (let i = 1; i <= 90; i += 1) {
  const id = String(i).padStart(3, '0');
  const category = (i - 1) % 6;

  if (category === 0) {
    const p = (i % 5) + 2;
    const q = (i % 4) + 1;
    const a = i + 2;
    const b = -((i % 9) + 1);
    const value = p * a - q * b;
    addQuestion(`aqa-gcse-maths-alg-fq-extra-${id}`, 'Foundation', `Find ${p}a − ${q}b when a = ${a} and b = ${b}.`, String(value), [String(value + 1), String(value - 1), String(p * a + q * b)], `Substitute first: ${p}(${a}) − ${q}(${b}) = ${value}.`);
  } else if (category === 1) {
    const a = (i % 8) + 2;
    const b = (i % 6) + 1;
    const c = (i % 7) + 3;
    const d = (i % 4) + 1;
    const answer = affine(a + b, c - d);
    addQuestion(`aqa-gcse-maths-alg-fq-extra-${id}`, 'Foundation', `Simplify ${a}x + ${c} + ${b}x − ${d}.`, answer, [affine(a + b, c + d), affine(a - b, c - d), affine(a + b, d - c)], `Collect the x-terms and constants separately: (${a} + ${b})x + (${c} − ${d}) = ${answer}.`);
  } else if (category === 2) {
    const k = (i % 7) + 2;
    const c = Math.floor((i - 1) / 6) + 1;
    const sign = i % 2 === 0 ? 1 : -1;
    const answer = affine(k, sign * k * c);
    addQuestion(`aqa-gcse-maths-alg-fq-extra-${id}`, 'Foundation', `Expand ${k}(x ${sign < 0 ? '−' : '+'} ${c}).`, answer, [affine(k, sign * c), affine(1, sign * k * c), affine(k * c, sign * k)], `Multiply both terms in the bracket by ${k}; the result is ${answer}.`);
  } else if (category === 3) {
    const a = (i % 8) + 2;
    const x = i + 1;
    const b = (i % 11) - 5;
    const total = a * x + b;
    addQuestion(`aqa-gcse-maths-alg-fq-extra-${id}`, 'Foundation', `Solve ${affine(a, b)} = ${total}.`, `x = ${x}`, [`x = ${x + 1}`, `x = ${x - 1}`, `x = ${-x}`], `Undo the addition or subtraction first, then divide by ${a}. This gives x = ${x}.`);
  } else if (category === 4) {
    const d = (i % 7) + 2;
    const c = (i % 13) - 6;
    const answer = `${d}n${c < 0 ? ' − ' : ' + '}${Math.abs(c)}`;
    const wrongNoConstant = c === 0 ? `${d + 1}n` : `${d}n`;
    const wrongCoefficient = c === 0 ? `${d + 2}n` : `${d + 1}n${c < 0 ? ' − ' : ' + '}${Math.abs(c)}`;
    const wrongConstant = `${d}n${c === 0 ? ' + 1' : c < 0 ? ' + ' : ' − '}${c === 0 ? '' : Math.abs(c)}`;
    addQuestion(`aqa-gcse-maths-alg-fq-extra-${id}`, 'Foundation', `Which is the nth term of the sequence ${Array.from({ length: 4 }, (_, index) => d * (index + 1) + c).join(', ')}?`, answer, [wrongNoConstant, wrongCoefficient, wrongConstant], `The common difference is ${d}, so start with ${d}n. The first term fixes the constant at ${c}.`);
  } else {
    const m = (i % 6) + 2;
    const boundary = i + 1;
    const c = (i % 9) - 4;
    const limit = m * boundary + c;
    addQuestion(`aqa-gcse-maths-alg-fq-extra-${id}`, 'Foundation', `Solve ${affine(m, c)} ≤ ${limit}.`, `x ≤ ${boundary}`, [`x < ${boundary}`, `x ≥ ${boundary}`, `x ≤ ${boundary + 1}`], `Subtract ${c}, then divide by the positive number ${m}; keep the inequality direction. The boundary is included.`);
  }
}

for (let i = 1; i <= 100; i += 1) {
  const id = String(i + 90).padStart(3, '0');
  const category = (i - 1) % 10;
  const band = Math.floor((i - 1) / 10) + 1;

  if (category === 0) {
    const a = band + 1;
    const b = band - 5;
    const x = i + 20;
    const total = a * x + b;
    addQuestion(`aqa-gcse-maths-alg-fq-extra-${id}`, 'Foundation', `Solve ${affine(a, b)} = ${total}.`, `x = ${x}`, [`x = ${x + 2}`, `x = ${x - 2}`, `x = ${-x}`], `Undo the constant term, then divide by ${a}; x = ${x}.`);
  } else if (category === 1) {
    const d = band + 1;
    const c = band;
    const answer = `${d}n + ${c}`;
    const terms = Array.from({ length: 4 }, (_, index) => d * (index + 1) + c);
    addQuestion(`aqa-gcse-maths-alg-fq-extra-${id}`, 'Foundation', `Which is the nth term of ${terms.join(', ')}, …?`, answer, [`${d}n`, `${d + 1}n + ${c}`, `${d}n + ${c + 1}`], `The common difference is ${d}, so begin with ${d}n. The first term fixes the constant at ${c}.`);
  } else if (category === 2) {
    const p = band + 1;
    const q = band + 2;
    const a = 3 * i + 4;
    const b = -(i + 1);
    const answer = p * a - q * b;
    addQuestion(`aqa-gcse-maths-alg-fq-extra-${id}`, 'Foundation', `Evaluate ${p}a − ${q}b when a = ${a} and b = ${b}.`, String(answer), [String(answer + 3), String(answer - 4), String(-answer)], `Substitute carefully: ${p}(${a}) − ${q}(${b}) = ${answer}.`);
  } else if (category === 3) {
    const k = band + 2;
    const c = band + 1;
    const answer = `${k}x + ${k * c}`;
    addQuestion(`aqa-gcse-maths-alg-fq-extra-${id}`, 'Foundation', `Expand ${k}(x + ${c}).`, answer, [`${k}x − ${k * c}`, `${k + 1}x + ${k * c}`, `${k}x + ${k * (c + 1)}`], `Multiply both terms by ${k}: ${k}x + ${k * c}.`);
  } else if (category === 4) {
    const k = band + 2;
    const answer = `${k}(2x + 5)`;
    addQuestion(`aqa-gcse-maths-alg-fq-extra-${id}`, 'Foundation', `Factorise ${2 * k}x + ${5 * k} fully.`, answer, [`${k}(2x + 4)`, `${2 * k}(x + 5)`, `${k}(x + 5)`], `The highest common factor is ${k}, giving ${k}(2x + 5).`);
  } else if (category === 5) {
    const m = band + 2;
    const boundary = i + 10;
    const c = band - 4;
    const limit = m * boundary + c;
    addQuestion(`aqa-gcse-maths-alg-fq-extra-${id}`, 'Foundation', `Solve ${affine(m, c)} ≤ ${limit}.`, `x ≤ ${boundary}`, [`x < ${boundary}`, `x ≥ ${boundary}`, `x ≤ ${boundary + 1}`], `Subtract ${c}, then divide by the positive number ${m}; the boundary is included, so x ≤ ${boundary}.`);
  } else if (category === 6) {
    const a = band + 3;
    const b = band + 5;
    const c = i - 50;
    const answer = `${a + b}x ${c < 0 ? '−' : '+'} ${Math.abs(c)}`;
    addQuestion(`aqa-gcse-maths-alg-fq-extra-${id}`, 'Foundation', `Simplify ${a}x + ${b}x ${c < 0 ? '−' : '+'} ${Math.abs(c)}.`, answer, [`${a + b - 1}x ${c < 0 ? '−' : '+'} ${Math.abs(c)}`, `${a + b}x ${c < 0 ? '+' : '−'} ${Math.abs(c)}`, `${a + b + 1}x ${c < 0 ? '−' : '+'} ${Math.abs(c)}`], `Combine the x-terms: ${a}x + ${b}x = ${a + b}x. The constant stays unchanged.`);
  } else if (category === 7) {
    const length = 4 * band + 20;
    const width = band + 3;
    const answer = 2 * length + 3 * width;
    addQuestion(`aqa-gcse-maths-alg-fq-extra-${id}`, 'Foundation', `Use P = 2l + 3w to find P when l = ${length} and w = ${width}.`, String(answer), [String(length + 3 * width), String(2 * length + width), String(answer + 5)], `Substitute: P = 2(${length}) + 3(${width}) = ${answer}.`);
  } else if (category === 8) {
    const k = band + 2;
    const b = band + 1;
    const x = i + 5;
    addQuestion(`aqa-gcse-maths-alg-fq-extra-${id}`, 'Foundation', `Solve ${k}(x + ${b}) = ${k * (x + b)}.`, `x = ${x}`, [`x = ${x + 1}`, `x = ${x - 1}`, `x = ${-x}`], `Divide both sides by ${k}, then subtract ${b}; x = ${x}.`);
  } else {
    const first = 2 * i + band;
    const difference = band + 2;
    const terms = Array.from({ length: 4 }, (_, index) => first + difference * index);
    const next = first + difference * 4;
    addQuestion(`aqa-gcse-maths-alg-fq-extra-${id}`, 'Foundation', `Find the next term: ${terms.join(', ')}, …`, String(next), [String(next - 1), String(next + 1), String(next - difference)], `The sequence increases by ${difference} each time, so the next term is ${next}.`);
  }
}

for (let i = 1; i <= 90; i += 1) {
  const id = String(i).padStart(3, '0');
  const category = (i - 1) % 10;

  if (category === 0) {
    const a = (i % 13) + 1;
    const b = (i % 8) + 2;
    const answer = `x²${signedTerm(a + b, 'x')}${signedTerm(a * b, '')}`;
    addQuestion(`aqa-gcse-maths-alg-hq-extra-${id}`, 'Higher', `Expand and simplify (x + ${a})(x + ${b}).`, answer, [`x²${signedTerm(a * b, 'x')}${signedTerm(a + b, '')}`, `x²${signedTerm(a + b, 'x')}${signedTerm(a * b + 1, '')}`, `x²${signedTerm(a + b + 1, 'x')}${signedTerm(a * b, '')}`], `Multiply each pair of terms and collect the x-terms: x² + ${a}x + ${b}x + ${a * b} = ${answer}.`);
  } else if (category === 1) {
    const [r, s] = factorPairs[Math.floor((i - 1) / 10)];
    const expression = monicQuadratic(r + s, r * s);
    const answer = `(x + ${r})(x + ${s})`;
    addQuestion(`aqa-gcse-maths-alg-hq-extra-${id}`, 'Higher', `Factorise ${expression}.`, answer, [`(x − ${r})(x − ${s})`, `(x + ${r})(x − ${s})`, `(x + ${r + s})(x + ${r * s})`], `The two numbers add to ${r + s} and multiply to ${r * s}; therefore ${expression} = ${answer}.`);
  } else if (category === 2) {
    const r = (i % 9) + 1;
    const s = (i % 7) + 2;
    const equation = monicQuadratic(s - r, -r * s);
    const answer = `x = ${r} or x = −${s}`;
    addQuestion(`aqa-gcse-maths-alg-hq-extra-${id}`, 'Higher', `Solve ${equation} = 0.`, answer, [`x = −${r + 1} or x = ${s}`, `x = ${r + 1} only`, `x = ${r} or x = ${s}`], `Factorise as (x − ${r})(x + ${s}) = 0, so the roots are x = ${r} and x = −${s}.`);
  } else if (category === 3) {
    const x = i + 2;
    const y = (i % 11) + 1;
    const sum = x + y;
    const difference = 2 * x - y;
    const answer = `x = ${x}, y = ${y}`;
    addQuestion(`aqa-gcse-maths-alg-hq-extra-${id}`, 'Higher', `Solve x + y = ${sum} and 2x − y = ${difference}.`, answer, [`x = ${y}, y = ${x}`, `x = ${x + 1}, y = ${y - 1}`, `x = ${x - 1}, y = ${y + 1}`], `Add the equations to obtain 3x = ${sum + difference}, giving x = ${x}; substitute to get y = ${y}.`);
  } else if (category === 4) {
    const gradient = (i % 7) + 1;
    const x1 = i;
    const y1 = 2 * i - 3;
    const step = (i % 5) + 1;
    const x2 = x1 + step;
    const y2 = y1 + gradient * step;
    addQuestion(`aqa-gcse-maths-alg-hq-extra-${id}`, 'Higher', `Find the gradient of the line through (${x1}, ${y1}) and (${x2}, ${y2}).`, String(gradient), [String(gradient + 1), String(gradient - 1), String(-gradient)], `Gradient = change in y ÷ change in x = ${gradient * step} ÷ ${step} = ${gradient}.`);
  } else if (category === 5) {
    const gradient = (i % 9) - 4;
    const intercept = (i % 11) - 5;
    const answer = `y = ${affine(gradient, intercept)}`;
    addQuestion(`aqa-gcse-maths-alg-hq-extra-${id}`, 'Higher', `A line has gradient ${gradient} and y-intercept ${intercept}. What is its equation?`, answer, [`y = ${affine(gradient, intercept + 1)}`, `y = ${affine(gradient + 1, intercept)}`, `y = ${affine(-gradient - 1, intercept)}`], `Use y = mx + c, with m = ${gradient} and c = ${intercept}; this gives ${answer}.`);
  } else if (category === 6) {
    const a = (i % 5) + 2;
    const b = (i % 7) - 3;
    const c = (i % 4) + 2;
    const d = (i % 9) - 4;
    const input = (i % 13) + 2;
    const inner = c * input + d;
    const answer = a * inner + b;
    addQuestion(`aqa-gcse-maths-alg-hq-extra-${id}`, 'Higher', `If f(x) = ${affine(a, b)} and g(x) = ${affine(c, d)}, find f(g(${input})).`, String(answer), [String(answer + 1), String(answer - 1), String(a * input + b)], `First g(${input}) = ${inner}; then f(${inner}) = ${answer}.`);
  } else if (category === 7) {
    const a = (i % 8) + 2;
    const b = (i % 13) - 6;
    const numerator = b < 0 ? `y + ${Math.abs(b)}` : `y − ${b}`;
    const answer = `x = (${numerator}) ÷ ${a}`;
    const oppositeNumerator = b === 0 ? 'y + 1' : b < 0 ? `y − ${Math.abs(b)}` : `y + ${b}`;
    addQuestion(`aqa-gcse-maths-alg-hq-extra-${id}`, 'Higher', `Rearrange y = ${affine(a, b)} to make x the subject.`, answer, [`x = (${numerator}) × ${a}`, `x = (${oppositeNumerator}) ÷ ${a}`, `x = (${numerator}) ÷ ${a + 1}`], `Undo the constant term, then divide by ${a}: ${answer}.`);
  } else if (category === 8) {
    const k = (i % 7) + 2;
    const boundary = i + 1;
    const c = (i % 10) - 5;
    const rhs = -k * boundary + c;
    addQuestion(`aqa-gcse-maths-alg-hq-extra-${id}`, 'Higher', `Solve −${k}x${c < 0 ? ' − ' : ' + '}${Math.abs(c)} > ${rhs}.`, `x < ${boundary}`, [`x > ${boundary}`, `x ≤ ${boundary}`, `x < ${boundary - 1}`], `After subtracting ${c}, divide by the negative coefficient −${k} and reverse the inequality sign. Thus x < ${boundary}.`);
  } else {
    const a = (i % 5) + 1;
    const b = (i % 7) - 3;
    const c = (i % 11) - 5;
    const n = (i % 8) + 4;
    const answer = a * n * n + b * n + c;
    addQuestion(`aqa-gcse-maths-alg-hq-extra-${id}`, 'Higher', `The nth term is ${quadraticSequence(a, b, c)}. What is the ${n}th term?`, String(answer), [String(answer + 1), String(answer - 1), String(a * n * n + c)], `Substitute n = ${n} into the nth-term rule: ${a}(${n})² ${b < 0 ? '−' : '+'} ${Math.abs(b)}(${n}) ${c < 0 ? '−' : '+'} ${Math.abs(c)} = ${answer}.`);
  }
}

export const AQA_GCSE_MATHEMATICS_ALGEBRA_VARIANT_CARDS = cards;
export const AQA_GCSE_MATHEMATICS_ALGEBRA_VARIANT_QUESTIONS = questions;
