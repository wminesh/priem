export type MoscowTag = 'Must' | 'Should' | 'Could' | 'Wont';

export type MatrixQuadrant = 'quick-wins' | 'big-bets' | 'fill-ins' | 'time-sinks';

export interface Project {
  id: string;
  name: string;
  value: number | null;
  effort: number | null;
  confidence: number | null;
  moscowTag: MoscowTag | null;
}

export interface AppState {
  projects: Project[];
}
