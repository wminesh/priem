import type {
  AppState,
  BreakdownItemStatus,
  BreakdownItemType,
  MoscowTag,
  Project,
  RiskLevel,
} from '../types';
import { createBreakdownItem, createProject } from './models';
import { normalizeProject } from './storage';

export function exportSnapshotJson(state: AppState): string {
  return JSON.stringify(
    {
      version: 1,
      exportedAt: new Date().toISOString(),
      projects: state.projects,
    },
    null,
    2
  );
}

function parseCsvRows(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }

  return rows.filter((r) => r.some((c) => c.trim().length > 0));
}

function toNullableScore(val: string | undefined): number | null {
  if (!val || !val.trim()) return null;
  const n = Number(val);
  if (!Number.isFinite(n) || n < 1 || n > 5) return null;
  return Math.round(n);
}

function toMoscowTag(val: string | undefined): MoscowTag | null {
  const v = (val ?? '').trim().toLowerCase();
  if (v === 'must' || v === 'must have') return 'Must';
  if (v === 'should' || v === 'should have') return 'Should';
  if (v === 'could' || v === 'could have') return 'Could';
  if (v === 'wont' || v === "won't" || v === "won't have") return 'Wont';
  return null;
}

function toRiskLevel(val: string | undefined): RiskLevel | null {
  const v = (val ?? '').trim().toLowerCase();
  if (v === 'low') return 'Low';
  if (v === 'medium') return 'Medium';
  if (v === 'high') return 'High';
  return null;
}

function toBreakdownType(val: string | undefined): BreakdownItemType {
  const v = (val ?? '').trim().toLowerCase();
  if (v === 'discovery') return 'Discovery';
  if (v === 'design') return 'Design';
  if (v === 'test') return 'Test';
  if (v === 'release') return 'Release';
  return 'Build';
}

function toBreakdownStatus(val: string | undefined): BreakdownItemStatus {
  const v = (val ?? '').trim().toLowerCase();
  if (v === 'doing') return 'Doing';
  if (v === 'done') return 'Done';
  return 'To do';
}

function toBreakdownSize(val: string | undefined): 1 | 2 | 3 | 4 | 5 {
  const n = Number(val);
  if (Number.isFinite(n) && n >= 1 && n <= 5) {
    return Math.round(n) as 1 | 2 | 3 | 4 | 5;
  }
  return 2;
}

function splitSemi(val: string | undefined): string[] {
  if (!val) return [];
  return val
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);
}

export function parseImportedFile(filename: string, content: string): Project[] {
  const trimmed = content.trim();
  if (!trimmed) {
    throw new Error('The selected file is empty.');
  }

  const lower = filename.toLowerCase();
  if (lower.endsWith('.json') || trimmed.startsWith('{') || trimmed.startsWith('[')) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      throw new Error('Invalid JSON file.');
    }

    const rawList = Array.isArray(parsed)
      ? parsed
      : parsed && typeof parsed === 'object' && Array.isArray((parsed as { projects?: unknown }).projects)
      ? (parsed as { projects: unknown[] }).projects
      : null;

    if (!rawList) {
      throw new Error('JSON must contain a "projects" array.');
    }

    const projects = rawList
      .filter((item): item is Partial<Project> & { name: string } => {
        return Boolean(item && typeof item === 'object' && typeof (item as { name?: unknown }).name === 'string' && (item as { name: string }).name.trim());
      })
      .map((item) => normalizeProject(item));

    if (projects.length === 0) {
      throw new Error('No valid projects found in JSON file.');
    }
    return projects;
  }

  // Unified CSV (Project + Breakdown Item rows)
  const rows = parseCsvRows(trimmed);
  if (rows.length < 2) {
    throw new Error('CSV file must include a header row and at least one project.');
  }

  const headers = rows[0].map((h) => h.trim().toLowerCase());
  const col = (name: string) => headers.indexOf(name);

  const nameIdx = col('project') !== -1 ? col('project') : col('name');
  if (nameIdx === -1) {
    throw new Error('CSV must include a "Project" or "Name" column.');
  }

  const projectMap = new Map<string, Project>();
  const pendingDeps: { projectKey: string; itemId: string; dependsOnTitle: string }[] = [];

  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const name = (r[nameIdx] ?? '').trim();
    if (!name) continue;

    const get = (h: string) => {
      const idx = col(h);
      return idx !== -1 ? r[idx] : undefined;
    };

    const rowType = (get('row type') ?? '').trim().toLowerCase();
    const key = name.toLowerCase();

    if (rowType === 'breakdown item') {
      let parent = projectMap.get(key);
      if (!parent) {
        parent = createProject({ name });
        projectMap.set(key, parent);
      }
      const itemTitle = (get('breakdown item') ?? '').trim();
      if (itemTitle) {
        const item = createBreakdownItem({
          title: itemTitle,
          type: toBreakdownType(get('breakdown type')),
          size: toBreakdownSize(get('breakdown size (1-5)')),
          doneWhen: (get('breakdown done when') ?? '').trim(),
          status: toBreakdownStatus(get('breakdown status')),
        });
        parent.breakdown.push(item);
        const depTitle = (get('breakdown depends on') ?? '').trim();
        if (depTitle) {
          pendingDeps.push({ projectKey: key, itemId: item.id, dependsOnTitle: depTitle });
        }
      }
      continue;
    }

    const proj = createProject({
      name,
      value: toNullableScore(get('value')),
      effort: toNullableScore(get('effort')),
      confidence: toNullableScore(get('confidence')),
      moscowTag: toMoscowTag(get('moscow')),
      dependencies: splitSemi(get('dependencies')),
      why: {
        problemStatement: (get('problem statement') ?? '').trim(),
        beneficiaries: splitSemi(get('who benefits')),
        benefitSummary: (get('how they benefit') ?? '').trim(),
      },
      planning: {
        riskLevel: toRiskLevel(get('risk level')),
        riskNote: (get('risk note') ?? '').trim(),
        stakeholders: splitSemi(get('stakeholders')),
        rationale: (get('rationale') ?? '').trim(),
      },
    });
    projectMap.set(key, proj);
  }

  // Resolve breakdown item dependencies by title
  for (const dep of pendingDeps) {
    const parent = projectMap.get(dep.projectKey);
    if (!parent) continue;
    const target = parent.breakdown.find(
      (b) => b.title.trim().toLowerCase() === dep.dependsOnTitle.toLowerCase()
    );
    if (target) {
      const item = parent.breakdown.find((b) => b.id === dep.itemId);
      if (item) item.dependsOnId = target.id;
    }
  }

  const projects = Array.from(projectMap.values());
  if (projects.length === 0) {
    throw new Error('No valid project rows found in CSV file.');
  }

  return projects;
}
