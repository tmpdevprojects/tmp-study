import type { Flashcard, Question } from '../study';

export type StudyScope = {
  subjectId: string;
  qualification: string;
  board: string;
  courseVariantId?: string;
  scienceRoute?: string;
  tier?: string;
  trackId?: string;
  /** Legacy display-only field for the existing starter corpus. */
  track?: string;
};

export type ScopedFlashcard = Flashcard & StudyScope;
export type ScopedQuestion = Question & StudyScope;
