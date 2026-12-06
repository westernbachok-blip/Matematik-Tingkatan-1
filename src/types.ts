export type NavTab = 'study' | 'lab' | 'practice' | 'flashcards';

export type LabType = 'linear' | 'quadratic' | 'circle' | 'sequences';

export type QuizDifficulty = 'foundational' | 'standard' | 'challenge';

export interface ConceptItem {
  id: string;
  title: string;
  explanation: string;
  formula: string;
}

export interface ExampleStep {
  label: string;
  math: string;
  explanation: string;
}

export interface WorkedExample {
  title: string;
  problem: string;
  steps: ExampleStep[];
  finalAnswer: string;
}

export interface Chapter {
  id: string;
  number: string;
  title: string;
  startPage: number;
  endPage: number;
  summary: string;
  recommendedLab: LabType;
  concepts: ConceptItem[];
  workedExample: WorkedExample;
}

export interface TextbookData {
  id: string;
  title: string;
  subtitle: string;
  sourceFileName: string | null;
  totalPages: number;
  isCustomPdf: boolean;
  chapters: Chapter[];
}

export interface PageExplanation {
  pageNumber: number;
  pageTitle: string;
  summary: string;
  concepts: Array<{
    title: string;
    explanation: string;
    formula: string;
  }>;
  workedExample: WorkedExample;
  studyTip: string;
}

export interface QuizQuestion {
  id: string;
  chapterId: string;
  difficulty: QuizDifficulty;
  prompt: string;
  options: string[];
  correctIndex: number;
  hint: string;
  solution: string;
  topic: string;
}

export interface Flashcard {
  id: string;
  chapterId: string;
  front: string;
  frontFormula: string;
  back: string;
  backFormula: string;
  topic: string;
}

export interface TutorMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  pageNumber?: number;
  mode?: 'socratic' | 'full-solution';
}

export interface StudyProgress {
  completedChapterIds: string[];
  answeredQuestions: Record<string, { selectedIndex: number; correct: boolean }>;
  cardStatus: Record<string, 'mastered' | 'review'>;
  pageNotes: Record<string, string>;
}
