import { ListChecks } from 'lucide-react';
import type { Project } from '../types';
import { getBreakdownRollup } from '../utils/models';

interface Props {
  project: Project;
}

export function ProjectCardTags({ project }: Props) {
  const { riskLevel, stakeholders } = project.planning;
  const depCount = project.dependencies.length;
  const rollup = getBreakdownRollup(project);

  const parts: string[] = [];
  if (riskLevel) parts.push(`Risk: ${riskLevel}`);
  if (depCount > 0) parts.push(`${depCount} ${depCount === 1 ? 'dependency' : 'dependencies'}`);
  if (stakeholders.length > 0) parts.push(stakeholders.join(', '));

  const riskBadgeTone =
    riskLevel === 'High'
      ? 'bg-rose-50 text-rose-700 border-rose-200'
      : riskLevel === 'Medium'
      ? 'bg-amber-50 text-amber-800 border-amber-200'
      : riskLevel === 'Low'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
      : 'bg-slate-50 text-slate-500 border-slate-200';

  if (parts.length === 0 && rollup.total === 0) return null;

  return (
    <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[10px]">
      {parts.length > 0 && (
        <span className={`inline-flex items-center rounded-md border px-1.5 py-0.5 font-medium ${riskBadgeTone}`}>
          {parts.join(' · ')}
        </span>
      )}
      {rollup.total > 0 && (
        <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-medium text-slate-600">
          <ListChecks className="h-2.5 w-2.5 text-indigo-600" />
          {rollup.total} {rollup.total === 1 ? 'item' : 'items'} · {rollup.doneCount}/{rollup.total} done
          {rollup.openDepsCount > 0 ? ` · ${rollup.openDepsCount} open dep` : ''}
        </span>
      )}
    </div>
  );
}
