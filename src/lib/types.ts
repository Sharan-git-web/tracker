export interface Problem {
  id: number;
  day: number;
  phase: string;
  topic: string;
  pattern: string;
  problem: string;
  difficulty: 'Easy' | 'Medium' | 'Hard' | '-';
  platform: string;
  link: string;
}

export type Status = 'not' | 'progress' | 'done' | 'revisit';
export type SolvedBy = 'notdone' | 'me' | 'ai' | 'partial';

export interface ProgressEntry {
  status: Status;
  solvedBy: SolvedBy;
  doneAt?: string;
}

export type Progress = Record<number, ProgressEntry>;

export type ViewKey = 'today' | 'day' | 'topic' | 'stats';
