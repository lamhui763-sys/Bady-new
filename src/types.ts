export interface BookPage {
  id: string;
  pageNumber: string; // "01" - "09"
  titleEn: string;
  titleZh: string;
  titleZhy?: string; // Colloquial Cantonese title
  storyEn: string;
  storyZh: string;
  storyZhy?: string; // Colloquial Cantonese story
  funFactEn: string;
  funFactZh: string;
  funFactZhy?: string; // Colloquial Cantonese fun fact
  bgColor: string; // Warm pastel Tailwind color or hex
  accentColor: string; // Vibrant Morandi accent
  textColor: string; // Dark charcoal or Morandi brown
  emoji: string; // Naive cute emoji icon
  soundEffect: 'pop' | 'cute' | 'sparkle' | 'warm' | 'happy' | 'bounce' | 'wave' | 'jingle';
  // Anchor points for interactive baby mapping
  markerX: number; // % from left
  markerY: number; // % from top
  interactiveDetails: {
    labelEn: string;
    labelZh: string;
    labelZhy?: string; // Colloquial Cantonese label
    descriptionEn: string;
    descriptionZh: string;
    descriptionZhy?: string; // Colloquial Cantonese description
    x: number;
    y: number;
  }[];
}

export type AppMode = 'grid' | 'book' | 'quiz' | 'cards';

export interface QuizState {
  currentQuestionIndex: number;
  score: number;
  completed: boolean;
  selectedPageId: string | null;
  isCorrect: boolean | null;
  feedbackVoicePlayed: boolean;
}
