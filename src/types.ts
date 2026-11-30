export type MoscowTag = 'Must' | 'Should' | 'Could' | 'Wont';

export type MatrixQuadrant = 'quick-wins' | 'big-bets' | 'fill-ins' | 'time-sinks';

export type RiskLevel = 'Low' | 'Medium' | 'High';

export type BreakdownItemType = 'Discovery' | 'Design' | 'Build' | 'Test' | 'Release';

export type BreakdownItemStatus = 'To do' | 'Doing' | 'Done';

export interface BreakdownItem {
  id: string;
  title: string;
  type: BreakdownItemType;
  size: 1 | 2 | 3 | 4 | 5;
  dependsOnId: string | null;
  doneWhen: string;
  status: BreakdownItemStatus;
}

export interface ProjectWhy {
  problemStatement: string;
  beneficiaries: string[];
  benefitSummary: string;
}

export interface ProjectPlanning {
  riskLevel: RiskLevel | null;
  riskNote: string;
  stakeholders: string[];
  rationale: string;
}

export interface Project {
  id: string;
  name: string;
  value: number | null;
  effort: number | null;
  confidence: number | null;
  moscowTag: MoscowTag | null;
  dependencies: string[];
  why: ProjectWhy;
  planning: ProjectPlanning;
  breakdown: BreakdownItem[];
}

export interface AppState {
  projects: Project[];
}

export interface ViewFilters {
  risk: 'all' | RiskLevel | 'unset';
  dependencies: 'all' | 'has' | 'missing';
  stakeholder: string;
}
