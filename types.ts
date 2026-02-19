
export interface Puzzle {
  id: string | number;
  title: string;
  scenario: string;
  solution: string;
  isAiGenerated?: boolean;
}

export interface ChatMessage {
  text: string;
  type: 'user' | 'ai' | 'system' | 'error';
}

export type GameStatus = 'select' | 'playing' | 'solved' | 'failed';
