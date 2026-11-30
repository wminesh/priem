import type { Project } from '../types';
import {
  MATRIX_QUADRANTS,
  computeEfficiencyScore,
  getDecisionNeeded,
  getMatrixQuadrant,
  getMissingDependencies,
  getProjectRecommendation,
  getRankedEfficiencyIds,
} from './models';

function escapeCsv(val: string | number | boolean | null | undefined): string {
  const s = val === null || val === undefined ? '' : String(val);
  if (s.includes('"') || s.includes(',') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function exportAllToCsv(projects: Project[]): string {
  const ranks = getRankedEfficiencyIds(projects);
  const headers = [
    'Row Type',
    'Project',
    'Problem Statement',
    'Who Benefits',
    'How They Benefit',
    'Recommendation',
    'Value',
    'Effort',
    'Confidence',
    'Efficiency Score',
    'Efficiency Rank',
    'Matrix Quadrant',
    'MoSCoW',
    'Risk Level',
    'Risk Note',
    'Dependencies',
    'Missing Dependencies',
    'Stakeholders',
    'Rationale',
    'Decision Needed',
    'Breakdown Item',
    'Breakdown Type',
    'Breakdown Size (1-5)',
    'Breakdown Depends On',
    'Breakdown Done When',
    'Breakdown Status',
  ];

  const rows: string[][] = [];

  for (const p of projects) {
    const rank = ranks.get(p.id);
    const quad = getMatrixQuadrant(p);

    rows.push(
      [
        'Project',
        p.name,
        p.why.problemStatement,
        p.why.beneficiaries.join('; '),
        p.why.benefitSummary,
        getProjectRecommendation(p, rank),
        p.value ?? '',
        p.effort ?? '',
        p.confidence ?? '',
        computeEfficiencyScore(p) ?? '',
        rank ?? '',
        quad ? MATRIX_QUADRANTS[quad].title : '',
        p.moscowTag ?? '',
        p.planning.riskLevel ?? '',
        p.planning.riskNote,
        p.dependencies.join('; '),
        getMissingDependencies(p, projects).join('; '),
        p.planning.stakeholders.join('; '),
        p.planning.rationale,
        getDecisionNeeded(p),
        '',
        '',
        '',
        '',
        '',
        '',
      ].map(escapeCsv)
    );

    const byId = new Map(p.breakdown.map((b) => [b.id, b.title]));
    for (const item of p.breakdown) {
      rows.push(
        [
          'Breakdown Item',
          p.name,
          '',
          '',
          '',
          '',
          '',
          '',
          '',
          '',
          '',
          '',
          '',
          '',
          '',
          '',
          '',
          '',
          '',
          '',
          item.title,
          item.type,
          item.size,
          item.dependsOnId ? byId.get(item.dependsOnId) ?? '' : '',
          item.doneWhen,
          item.status,
        ].map(escapeCsv)
      );
    }
  }

  return [headers.map(escapeCsv).join(','), ...rows.map((r) => r.join(','))].join('\r\n');
}

export function downloadCsv(filename: string, csvContent: string) {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
