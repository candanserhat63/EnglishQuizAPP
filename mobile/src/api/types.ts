export interface ApiEnvelope<T> {
  success: boolean;
  data: T | null;
  message: string | null;
}

export type Level = 1 | 2 | 3;
export type OptionKey = 'A' | 'B' | 'C' | 'D';

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  preferredLevel: Level;
  totalScore: number;
  createdAt: string;
}

export interface AuthResponse {
  sessionToken: string;
  expiresAt: string;
  user: UserProfile;
}

export interface Topic {
  id: number;
  name: string;
  level: Level;
  description: string;
  questionCount: number;
}

export interface QuizOption {
  key: OptionKey;
  text: string;
}

export interface QuizQuestion {
  id: string;
  orderIndex: number;
  topicName: string;
  questionText: string;
  options: QuizOption[];
}

export interface StartQuizRequest {
  level: Level;
  topicId?: number | null;
  questionCount: 5 | 10;
  mistakesOnly?: boolean;
}

export interface StartQuizResponse {
  attemptId: string;
  level: Level;
  topicId: number | null;
  isReviewMode: boolean;
  pointsPerQuestion: number;
  questions: QuizQuestion[];
}

export interface SubmitAnswerResponse {
  questionId: string;
  selectedOption: OptionKey;
  isCorrect: boolean;
  correctOption: OptionKey;
  correctOptionText: string;
  turkishExplanation: string;
}

export interface AnswerReview {
  questionId: string;
  orderIndex: number;
  topicName: string;
  questionText: string;
  options: QuizOption[];
  selectedOption: OptionKey | null;
  correctOption: OptionKey;
  isCorrect: boolean;
  turkishExplanation: string;
}

export interface FinishQuizResponse {
  attemptId: string;
  level: Level;
  isReviewMode: boolean;
  totalQuestions: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
  successRate: number;
  score: number;
  totalScore: number;
  levelUpSuggested: boolean;
  suggestedLevel: Level | null;
  review: AnswerReview[];
}

export interface Mistake {
  questionId: string;
  level: Level;
  topicName: string;
  questionText: string;
  options: QuizOption[];
  lastSelectedOption: OptionKey | null;
  correctOption: OptionKey;
  turkishExplanation: string;
  wrongCount: number;
  lastAnsweredAt: string;
}

export interface LevelStat {
  level: Level;
  levelName: string;
  completedQuizzes: number;
  answeredQuestions: number;
  correctAnswers: number;
  successRate: number;
  bestScore: number;
}

export interface RecentAttempt {
  attemptId: string;
  level: Level;
  topicName: string | null;
  isReviewMode: boolean;
  score: number;
  correctCount: number;
  totalQuestions: number;
  completedAt: string;
}

export interface UserStats {
  totalScore: number;
  completedQuizzes: number;
  preferredLevel: Level;
  mistakeCount: number;
  levels: LevelStat[];
  recentAttempts: RecentAttempt[];
}
