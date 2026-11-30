import {
  AQA_GCSE_MATHEMATICS_ALGEBRA_CARDS,
  AQA_GCSE_MATHEMATICS_ALGEBRA_QUESTIONS,
} from '../packs/aqa-gcse-mathematics-algebra';
import {
  AQA_GCSE_MATHEMATICS_ALGEBRA_VARIANT_CARDS,
  AQA_GCSE_MATHEMATICS_ALGEBRA_VARIANT_QUESTIONS,
} from '../packs/aqa-gcse-mathematics-algebra-variants';
import type { ScopedFlashcard, ScopedQuestion } from './types';

// Add reviewed qualification/board packs here; generic starters remain in study.ts.
export const CONTENT_BANK_FLASHCARDS: ScopedFlashcard[] = [
  ...AQA_GCSE_MATHEMATICS_ALGEBRA_CARDS,
  ...AQA_GCSE_MATHEMATICS_ALGEBRA_VARIANT_CARDS,
];

export const CONTENT_BANK_QUESTIONS: ScopedQuestion[] = [
  ...AQA_GCSE_MATHEMATICS_ALGEBRA_QUESTIONS,
  ...AQA_GCSE_MATHEMATICS_ALGEBRA_VARIANT_QUESTIONS,
];
