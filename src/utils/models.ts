import type { MatrixQuadrant, MoscowTag, Project } from '../types';

export const VALUE_LABELS: Record<number, { short: string; guide: string }> = {
  1: { short: 'Minimal', guide: 'Negligible customer or business impact' },
  2: { short: 'Low', guide: 'Minor incremental improvement' },
  3: { short: 'Moderate', guide: 'Meaningful improvement for a segment' },
  4: { short: 'High', guide: 'Strong strategic or revenue/retention lift' },
  5: { short: 'Critical', guide: 'Transformative or existential business priority' },
};

export const EFFORT_LABELS: Record<number, { short: string; guide: string }> = {
  1: { short: 'Trivial', guide: 'Days of work, minimal coordination' },
  2: { short: 'Small', guide: '1–2 weeks, single team' },
  3: { short: 'Medium', guide: '2–4 weeks, light cross-team work' },
  4: { short: 'Large', guide: '1–2 months, multi-team coordination' },
  5: { short: 'Massive', guide: 'Quarter+, heavy architecture or risk' },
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
    description: 'Desirable if effort permits',
    badgeClass: 'bg-sky-100 text-sky-800 border-sky-200',
  },
  Wont: {
    label: "Won't Have",
    description: 'Explicitly deferred',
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

export function createProject(partial: Partial<Project> & { name: string }): Project {
  return {
    id: partial.id ?? `proj_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    name: partial.name.trim(),
    value: partial.value ?? null,
    effort: partial.effort ?? null,
    confidence: partial.confidence ?? null,
    moscowTag: partial.moscowTag ?? null,
  };
}

export function computeEfficiencyScore(project: Project): number | null {
  if (project.value === null || project.effort === null || project.confidence === null) {
    return null;
  }
  return Number(((project.value * project.confidence) / project.effort).toFixed(2));
}

export function getMatrixQuadrant(project: Project): MatrixQuadrant | null {
  if (project.value === null || project.effort === null) return null;
  const highValue = project.value >= 4;
  const highEffort = project.effort >= 4;
  if (highValue && !highEffort) return 'quick-wins';
  if (highValue && highEffort) return 'big-bets';
  if (!highValue && !highEffort) return 'fill-ins';
  return 'time-sinks';
}

export function getRankedEfficiencyIds(projects: Project[]): Map<string, number> {
  const scored = projects
    .map((p) => ({
      id: p.id,
      score: computeEfficiencyScore(p),
      name: p.name,
    }))
    .filter((x): x is { id: string; score: number; name: string } => x.score !== null);

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.name.localeCompare(b.name);
  });

  const map = new Map<string, number>();
  scored.forEach((item, idx) => map.set(item.id, idx + 1));
  return map;
}
