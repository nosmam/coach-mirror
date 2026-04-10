export type UtteranceCategory = 'positive' | 'negative' | 'tactical' | 'neutral';

export interface Utterance {
  id: string;
  text: string;
  startTime: number;
  endTime: number;
  category: UtteranceCategory;
  confidence: number;
  speakerLabel?: string;
}

export interface SessionReport {
  positiveCount: number;
  negativeCount: number;
  tacticalCount: number;
  neutralCount: number;
  positiveRate: number;
  summary: string;
  improvementPoints: string[];
  highlightUtterances: string[];
}

export interface CoachingSession {
  id: string;
  title: string;
  date: string;
  sport: string;
  ageCategory: string;
  opponentName: string;
  score: string;
  isAnalyzed: boolean;
  utterances: Utterance[];
  report?: SessionReport;
  createdAt: string;
}

export interface SportTemplate {
  sport: string;
  ageCategory: string;
  displayName: string;
  guidelines: string[];
  positiveKeywords: string[];
  negativeKeywords: string[];
  tacticalKeywords: string[];
  evaluationPrompt: string;
}

export interface WhisperSegment {
  start: number;
  end: number;
  text: string;
}

export interface AnalysisResult {
  classifications: { index: number; category: string; confidence: number }[];
  summary: string;
  improvementPoints: string[];
  highlights: string[];
}
