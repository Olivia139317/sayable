export type ScenarioId = 
  | 'classroom-discussion'
  | 'daily-conversation'
  | 'polite-disagreement'
  | 'buying-time';

export interface Scenario {
  id: ScenarioId;
  label: string;
  description: string;
  resultLabel: string;
  resultDescription: string;
  color: string; // Tailwind color class prefix or hex
}

export interface Expression {
  id: string;
  text: string;
  label: string;
  explanation?: string; // Short reason for recommendation
  isRecommended?: boolean;
}

export interface SavedItem {
  id: string;
  chinese: string;
  english: string;
  scenario: ScenarioId;
  tone: string; // Derived from scenario label
  createdAt: number;
}

export interface HistoryRecord {
  id: string;
  timestamp: number;
  scenarioId: ScenarioId;
  chinese: string;
  expressions: Expression[];
}
