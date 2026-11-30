import { AlertTriangle, Download, ArrowRight } from 'lucide-react';
import type { Project } from '../types';
import {
  getDecisionNeeded,
  getLeadershipExportGaps,
  getMissingDependencies,
  getProjectRecommendation,
  getRankedEfficiencyIds,
} from '../utils/models';
import {
  downloadCsv,
  exportBreakdownToCsv,
  exportSummaryToCsv,
} from '../utils/csvExport';

interface Props {
  projects: Project[];
  allProjects?: Project[];
  onSelectProject: (id: string) => void;
}

export function CompareSection({
  projects,
  allProjects = projects,
  onSelectProject,
}: Props) {
  const rankMap = getRankedEfficiencyIds(allProjects);

  const sorted = [...projects].sort((a, b) => {
    const ra = rankMap.get(a.id) ?? Number.MAX_SAFE_INTEGER;
    const rb = rankMap.get(b.id) ?? Number.MAX_SAFE_INTEGER;
    if (ra !== rb) return ra - rb;
    return a.name.localeCompare(b.name);
  });

  const exportGaps = getLeadershipExportGaps(projects);
  const totalBreakdownItems = projects.reduce((s, p) => s + p.breakdown.length, 0);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Compare & Leadership Summary
          </h2>
          <p className="text-xs text-slate-500">
            Problem → Who benefits → Recommendation → Effort & confidence → Risks & dependencies → Decision needed
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => downloadCsv('priem-breakdown.csv', exportBreakdownToCsv(projects))}
            disabled={totalBreakdownItems === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            Export Breakdown CSV
          </button>
          <button
            type="button"
            onClick={() => downloadCsv('priem-leadership-summary.csv', exportSummaryToCsv(projects))}
            disabled={projects.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            Export Summary CSV
          </button>
        </div>
      </div>

      {/* Pre-export gap warning */}
      {exportGaps.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
            <span>
              <strong>{exportGaps.length}</strong> project{exportGaps.length === 1 ? '' : 's'} missing a{' '}
              <strong>problem statement</strong> or <strong>beneficiary</strong> before export:{' '}
              {exportGaps.map((p) => p.name).join(', ')}
            </span>
          </div>
        </div>
      )}

      {sorted.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 py-8 text-center text-xs text-slate-400">
          No matching projects.
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {sorted.map((p) => {
            const rank = rankMap.get(p.id);
            const recommendation = getProjectRecommendation(p, rank);
            const decisionNeeded = getDecisionNeeded(p);
            const missingDeps = getMissingDependencies(p, allProjects);
            const hasGap =
              !p.why.problemStatement.trim() || p.why.beneficiaries.length === 0;

            return (
              <div
                key={p.id}
                onClick={() => onSelectProject(p.id)}
                className={`cursor-pointer rounded-xl border p-3.5 transition hover:border-indigo-300 ${
                  hasGap ? 'border-amber-200 bg-amber-50/20' : 'border-slate-200 bg-slate-50/40'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {rank !== undefined && (
                      <span className="rounded-md bg-indigo-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                        #{rank}
                      </span>
                    )}
                    <h3 className="text-xs font-bold text-slate-900">{p.name}</h3>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-600">
                    Edit details <ArrowRight className="h-3 w-3" />
                  </span>
                </div>

                <dl className="mt-2.5 grid gap-1.5 text-[11px]">
                  <div className="flex gap-1.5">
                    <dt className="w-28 shrink-0 font-semibold text-slate-500">Problem:</dt>
                    <dd className="text-slate-800">
                      {p.why.problemStatement.trim() || (
                        <span className="font-medium text-amber-700">Missing problem statement</span>
                      )}
                    </dd>
                  </div>
                  <div className="flex gap-1.5">
                    <dt className="w-28 shrink-0 font-semibold text-slate-500">Who benefits:</dt>
                    <dd className="text-slate-800">
                      {p.why.beneficiaries.length > 0 ? (
                        p.why.beneficiaries.join(', ')
                      ) : (
                        <span className="font-medium text-amber-700">Missing beneficiary</span>
                      )}
                    </dd>
                  </div>
                  <div className="flex gap-1.5">
                    <dt className="w-28 shrink-0 font-semibold text-slate-500">Recommendation:</dt>
                    <dd className="font-medium text-indigo-800">{recommendation}</dd>
                  </div>
                  <div className="flex gap-1.5">
                    <dt className="w-28 shrink-0 font-semibold text-slate-500">Effort & conf.:</dt>
                    <dd className="text-slate-700">
                      Effort {p.effort ?? '—'}/5 · Confidence {p.confidence ?? '—'}/5
                    </dd>
                  </div>
                  <div className="flex gap-1.5">
                    <dt className="w-28 shrink-0 font-semibold text-slate-500">Risks & deps:</dt>
                    <dd className="text-slate-700">
                      {p.planning.riskLevel ? `Risk: ${p.planning.riskLevel}` : 'Risk: Unset'}
                      {p.planning.riskNote ? ` (${p.planning.riskNote})` : ''}
                      {p.dependencies.length > 0
                        ? ` · Deps: ${p.dependencies.join(', ')}`
                        : ' · No dependencies'}
                      {missingDeps.length > 0 && (
                        <span className="ml-1 font-semibold text-rose-700">
                          (Missing: {missingDeps.join(', ')})
                        </span>
                      )}
                    </dd>
                  </div>
                  <div className="flex gap-1.5">
                    <dt className="w-28 shrink-0 font-semibold text-slate-500">Decision needed:</dt>
                    <dd className="font-semibold text-slate-900">{decisionNeeded}</dd>
                  </div>
                </dl>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
