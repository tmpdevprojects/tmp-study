import type { Flashcard, Question } from '../study';

export type StudyScope = {
  subjectId: string;
  qualification: string;
  board: string;
  track?: 'Foundation' | 'Higher';
};

export type ScopedFlashcard = Flashcard & StudyScope;
export type ScopedQuestion = Question & StudyScope;
