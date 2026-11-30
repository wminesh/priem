import type {
  BreakdownItem,
  BreakdownItemType,
  MatrixQuadrant,
  MoscowTag,
  Project,
  ProjectPlanning,
  ProjectWhy,
  ViewFilters,
} from '../types';

export const VALUE_LABELS: Record<number, { short: string; guide: string }> = {
  1: { short: 'Minimal', guide: 'Negligible customer or business impact' },
  2: { short: 'Low', guide: 'Minor incremental improvement' },
  3: { short: 'Moderate', guide: 'Meaningful improvement for a segment' },
  4: { short: 'High', guide: 'Strong strategic or revenue/retention lift' },
  5: { short: 'Critical', guide: 'Transformative or existential business priority' },
};

export const EFFORT_LABELS: Record<number, { short: string; guide: string }> = {
  1: { short: 'Trivial (1 pt)', guide: 'Days of work, minimal coordination' },
  2: { short: 'Small (2 pts)', guide: '1–2 weeks, single team' },
  3: { short: 'Medium (3 pts)', guide: '2–4 weeks, light cross-team work' },
  4: { short: 'Large (4 pts)', guide: '1–2 months, multi-team coordination' },
  5: { short: 'Massive (5 pts)', guide: 'Quarter+, heavy architecture or risk' },
};

export const CONFIDENCE_LABELS: Record<number, { short: string; guide: string }> = {
  1: { short: 'Guess', guide: 'Pure intuition, no supporting evidence' },
  2: { short: 'Low', guide: 'Anecdotal feedback, needs discovery' },
  3: { short: 'Moderate', guide: 'Some user data or technical validation' },
  4: { short: 'High', guide: 'Strong research and clear scope' },
  5: { short: 'Validated', guide: 'Proven demand and spike-verified effort' },
};

export const MOSCOW_LABELS: Record<MoscowTag, { label: string; description: string; badgeClass: string }> = {
  Must: {
    label: 'Must Have',
    description: 'Non-negotiable for release viability',
    badgeClass: 'bg-rose-100 text-rose-800 border-rose-200',
  },
  Should: {
    label: 'Should Have',
    description: 'High priority, include if capacity allows',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
  },
  Could: {
    label: 'Could Have',
    description: 'Desirable if buffer and effort permit',
    badgeClass: 'bg-sky-100 text-sky-800 border-sky-200',
  },
  Wont: {
    label: "Won't Have",
    description: 'Explicitly deferred from this release',
    badgeClass: 'bg-slate-100 text-slate-600 border-slate-200',
  },
};

export const MATRIX_QUADRANTS: Record<
  MatrixQuadrant,
  { title: string; subtitle: string; defaultValue: number; defaultEffort: number; tone: string }
> = {
  'quick-wins': {
    title: 'Quick Wins',
    subtitle: 'High Value (4–5) · Low Effort (1–3)',
    defaultValue: 4,
    defaultEffort: 2,
    tone: 'border-emerald-200 bg-emerald-50/60',
  },
  'big-bets': {
    title: 'Big Bets',
    subtitle: 'High Value (4–5) · High Effort (4–5)',
    defaultValue: 5,
    defaultEffort: 4,
    tone: 'border-indigo-200 bg-indigo-50/60',
  },
  'fill-ins': {
    title: 'Fill-ins',
    subtitle: 'Low Value (1–3) · Low Effort (1–3)',
    defaultValue: 2,
    defaultEffort: 2,
    tone: 'border-amber-200 bg-amber-50/60',
  },
  'time-sinks': {
    title: 'Time Sinks',
    subtitle: 'Low Value (1–3) · High Effort (4–5)',
    defaultValue: 2,
    defaultEffort: 4,
    tone: 'border-rose-200 bg-rose-50/60',
  },
};

export const BENEFICIARY_OPTIONS = [
  'Enterprise Users',
  'End Users',
  'Admins',
  'Sales',
  'Support',
  'Security',
  'Finance',
];

export const STAKEHOLDER_OPTIONS = [
  'Product',
  'Engineering',
  'Design',
  'Sales',
  'Security',
  'Legal',
  'Finance',
  'Support',
  'Leadership',
];

export const BREAKDOWN_TYPES: BreakdownItemType[] = [
  'Discovery',
  'Design',
  'Build',
  'Test',
  'Release',
];

export function createEmptyWhy(): ProjectWhy {
  return {
    problemStatement: '',
    beneficiaries: [],
    benefitSummary: '',
  };
}

export function createEmptyPlanning(): ProjectPlanning {
  return {
    riskLevel: null,
    riskNote: '',
    stakeholders: [],
    rationale: '',
  };
}

export function createBreakdownItem(
  partial: Partial<BreakdownItem> & { title: string }
): BreakdownItem {
  return {
    id: partial.id ?? `item_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    title: partial.title,
    type: partial.type ?? 'Build',
    size: partial.size ?? 2,
    dependsOnId: partial.dependsOnId ?? null,
    doneWhen: partial.doneWhen ?? '',
    status: partial.status ?? 'To do',
  };
}

export function createStarterBreakdown(): BreakdownItem[] {
  const defaults: { type: BreakdownItemType; title: string; doneWhen: string }[] = [
    { type: 'Discovery', title: 'Technical spike & edge cases', doneWhen: 'Approach & risks documented' },
    { type: 'Design', title: 'UX flow & API contract', doneWhen: 'Design & schema reviewed' },
    { type: 'Build', title: 'Core implementation', doneWhen: 'Feature works behind flag' },
    { type: 'Test', title: 'Automated & QA verification', doneWhen: 'Tests pass in staging' },
    { type: 'Release', title: 'Rollout & monitoring', doneWhen: 'Enabled for target users' },
  ];
  return defaults.map((d) =>
    createBreakdownItem({
      title: d.title,
      type: d.type,
      size: 2,
      doneWhen: d.doneWhen,
      status: 'To do',
    })
  );
}

export function createProject(partial: Partial<Project> & { name: string }): Project {
  return {
    id: partial.id ?? `proj_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    name: partial.name.trim(),
    value: partial.value ?? null,
    effort: partial.effort ?? null,
    confidence: partial.confidence ?? null,
    moscowTag: partial.moscowTag ?? null,
    dependencies: partial.dependencies ?? [],
    why: partial.why ?? createEmptyWhy(),
    planning: partial.planning ?? createEmptyPlanning(),
    breakdown: partial.breakdown ?? [],
  };
}

export function computeEfficiencyScore(p: Project): number | null {
  if (p.value === null || p.effort === null || p.confidence === null) return null;
  return Number(((p.value * p.confidence) / p.effort).toFixed(2));
}

export function getRankedEfficiencyIds(projects: Project[]): Map<string, number> {
  const scored = projects
    .map((p) => ({
      id: p.id,
      score: computeEfficiencyScore(p),
      name: p.name,
    }))
    .filter((x) => x.score !== null) as { id: string; score: number; name: string }[];

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.name.localeCompare(b.name);
  });

  const map = new Map<string, number>();
  scored.forEach((item, idx) => map.set(item.id, idx + 1));
  return map;
}

export function getMatrixQuadrant(p: Project): MatrixQuadrant | null {
  if (p.value === null || p.effort === null) return null;
  const highValue = p.value >= 4;
  const highEffort = p.effort >= 4;
  if (highValue && !highEffort) return 'quick-wins';
  if (highValue && highEffort) return 'big-bets';
  if (!highValue && !highEffort) return 'fill-ins';
  return 'time-sinks';
}

export function getMissingDependencies(project: Project, allProjects: Project[]): string[] {
  if (!project.dependencies.length) return [];
  const known = new Set(
    allProjects.flatMap((p) => [p.id.toLowerCase(), p.name.trim().toLowerCase()])
  );
  return project.dependencies.filter((dep) => !known.has(dep.trim().toLowerCase()));
}

export function getBreakdownRollup(project: Project): {
  total: number;
  doneCount: number;
  openDepsCount: number;
} {
  const items = project.breakdown ?? [];
  const total = items.length;
  const doneCount = items.filter((i) => i.status === 'Done').length;
  const byId = new Map(items.map((i) => [i.id, i]));
  const openDepsCount = items.filter((i) => {
    if (!i.dependsOnId) return false;
    const dep = byId.get(i.dependsOnId);
    return dep ? dep.status !== 'Done' : false;
  }).length;
  return { total, doneCount, openDepsCount };
}

export function getLeadershipExportGaps(projects: Project[]): Project[] {
  return projects.filter(
    (p) => !p.why?.problemStatement?.trim() || (p.why?.beneficiaries?.length ?? 0) === 0
  );
}

export function filterProjects(
  projects: Project[],
  filters: ViewFilters,
  allProjects: Project[] = projects
): Project[] {
  return projects.filter((p) => {
    if (filters.risk !== 'all') {
      if (filters.risk === 'unset' && p.planning.riskLevel !== null) return false;
      if (filters.risk !== 'unset' && p.planning.riskLevel !== filters.risk) return false;
    }
    if (filters.dependencies !== 'all') {
      if (filters.dependencies === 'has' && p.dependencies.length === 0) return false;
      if (
        filters.dependencies === 'missing' &&
        getMissingDependencies(p, allProjects).length === 0
      ) {
        return false;
      }
    }
    if (filters.stakeholder !== 'all') {
      const hasStakeholder = p.planning.stakeholders.some(
        (s) => s.toLowerCase() === filters.stakeholder.toLowerCase()
      );
      if (!hasStakeholder) return false;
    }
    return true;
  });
}

export function getProjectRecommendation(p: Project, rank?: number): string {
  const quad = getMatrixQuadrant(p);
  const quadTitle = quad ? MATRIX_QUADRANTS[quad].title : null;
  if (p.moscowTag === 'Must') {
    return rank ? `Prioritize now (#${rank} Efficiency · Must Have)` : 'Prioritize now (Must Have)';
  }
  if (p.moscowTag === 'Wont') {
    return "Defer from current scope (Won't Have)";
  }
  if (quadTitle && p.moscowTag) {
    return `${p.moscowTag} · ${quadTitle}${rank ? ` (#${rank})` : ''}`;
  }
  if (quadTitle) return `${quadTitle}${rank ? ` (#${rank})` : ''}`;
  if (p.moscowTag) return `${MOSCOW_LABELS[p.moscowTag].label}`;
  return rank ? `Ranked #${rank} in Efficiency` : 'Needs scoring';
}

export function getDecisionNeeded(p: Project): string {
  const missingWhy = !p.why.problemStatement.trim() || p.why.beneficiaries.length === 0;
  if (missingWhy) return 'Complete problem statement & beneficiaries';
  if (p.value === null || p.effort === null || p.confidence === null) {
    return 'Score Value, Effort & Confidence';
  }
  if (p.confidence <= 2 && p.value >= 4) {
    return 'Approve discovery spike (low confidence)';
  }
  if (p.planning.riskLevel === 'High') {
    return 'Review high-risk mitigation before commit';
  }
  if (!p.moscowTag) return 'Assign MoSCoW release tag';
  return `Confirm ${p.moscowTag} scope`;
}
