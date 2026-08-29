// FIX: Removed circular import/export declarations. A file cannot import types from itself.
export enum Category {
  EQUATION = 'Equation',
  CONCEPT = 'Concept',
  HOW_TO = 'How-To',
  PARAMETER = 'Parameter',
}

export enum Domain {
  PHARMACOKINETICS = 'Pharmacokinetics',
  PHARMACODYNAMICS = 'Pharmacodynamics',
  PHARMACOLOGY = 'Pharmacology',
  MODELLING = 'Modelling',
}

export type Page = 'glossary' | 'settings' | 'about' | 'privacy';

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number; // index of the correct option
}

export interface Quiz {
  title: string;
  questions: QuizQuestion[];
}

export interface CodeSnippet {
  language: 'R' | 'NONMEM';
  code: string;
}

export interface GlossaryItem {
  id: string;
  term: string;
  category: Category;
  domain?: Domain;
  definition: string;
  details: string;
  equation?: string;
  calculatorComponent?: string;
  quiz?: Quiz;
  clinicalRelevance?: string;
  relatedIds?: string[];
  visualizationComponent?: string;
  codeSnippets?: CodeSnippet[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface Settings {
  theme: 'light' | 'dark';
  sortOrder: 'asc' | 'desc' | 'category';
  itemsPerPage: 9 | 12 | 18 | 999;
  visibleTabs: {
    assistant: boolean;
    details: boolean;
    calculator: boolean;
    quiz: boolean;
  };
}