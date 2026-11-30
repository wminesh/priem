import { Filter, X } from 'lucide-react';
import type { Project, RiskLevel, ViewFilters } from '../types';
import { STAKEHOLDER_OPTIONS } from '../utils/models';

interface Props {
  filters: ViewFilters;
  projects: Project[];
  filteredCount: number;
  onChange: (next: ViewFilters) => void;
}

export function ViewFilterBar({ filters, projects, filteredCount, onChange }: Props) {
  const allStakeholders = Array.from(
    new Set([
      ...STAKEHOLDER_OPTIONS,
      ...projects.flatMap((p) => p.planning.stakeholders),
    ])
  ).sort((a, b) => a.localeCompare(b));

  const isActive =
    filters.risk !== 'all' ||
    filters.dependencies !== 'all' ||
    filters.stakeholder !== 'all';

  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-2xs">
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
          <Filter className="h-3.5 w-3.5 text-indigo-600" />
          Filters
        </span>

        <select
          value={filters.risk}
          onChange={(e) =>
            onChange({ ...filters, risk: e.target.value as 'all' | RiskLevel | 'unset' })
          }
          aria-label="Filter by risk"
          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700 focus:border-indigo-500 focus:bg-white focus:outline-none"
        >
          <option value="all">Risk: All</option>
          <option value="High">Risk: High</option>
          <option value="Medium">Risk: Medium</option>
          <option value="Low">Risk: Low</option>
          <option value="unset">Risk: Unset</option>
        </select>

        <select
          value={filters.dependencies}
          onChange={(e) =>
            onChange({
              ...filters,
              dependencies: e.target.value as ViewFilters['dependencies'],
            })
          }
          aria-label="Filter by dependencies"
          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700 focus:border-indigo-500 focus:bg-white focus:outline-none"
        >
          <option value="all">Dependencies: All</option>
          <option value="has">Has dependencies</option>
          <option value="missing">Missing dependencies</option>
        </select>

        <select
          value={filters.stakeholder}
          onChange={(e) => onChange({ ...filters, stakeholder: e.target.value })}
          aria-label="Filter by stakeholder"
          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700 focus:border-indigo-500 focus:bg-white focus:outline-none"
        >
          <option value="all">Stakeholder: All</option>
          {allStakeholders.map((s) => (
            <option key={s} value={s}>
              Stakeholder: {s}
            </option>
          ))}
        </select>

        {isActive && (
          <button
            type="button"
            onClick={() =>
              onChange({ risk: 'all', dependencies: 'all', stakeholder: 'all' })
            }
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-indigo-600 hover:bg-indigo-50"
          >
            <X className="h-3 w-3" />
            Reset
          </button>
        )}
      </div>

      <div className="text-xs text-slate-500">
        Showing <span className="font-semibold text-slate-800">{filteredCount}</span> of{' '}
        <span className="font-semibold text-slate-800">{projects.length}</span> projects
      </div>
    </div>
  );
}
