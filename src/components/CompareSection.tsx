import type { Project } from '../types';
import {
  MATRIX_QUADRANTS,
  MOSCOW_LABELS,
  computeEfficiencyScore,
  getMatrixQuadrant,
  getRankedEfficiencyIds,
} from '../utils/models';

interface Props {
  projects: Project[];
}

export function CompareSection({ projects }: Props) {
  const rankMap = getRankedEfficiencyIds(projects);

  const sorted = [...projects].sort((a, b) => {
    const ra = rankMap.get(a.id) ?? Number.MAX_SAFE_INTEGER;
    const rb = rankMap.get(b.id) ?? Number.MAX_SAFE_INTEGER;
    if (ra !== rb) return ra - rb;
    return a.name.localeCompare(b.name);
  });

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
      <div className="mb-3">
        <h2 className="text-sm font-semibold text-slate-900">Compare Models</h2>
        <p className="text-xs text-slate-500">
          Side-by-side summary across Efficiency, Value vs. Effort, and MoSCoW.
        </p>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full border-collapse text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600">
            <tr>
              <th className="px-4 py-2.5">Project</th>
              <th className="px-4 py-2.5">V / E / C</th>
              <th className="px-4 py-2.5">Efficiency</th>
              <th className="px-4 py-2.5">Value vs. Effort</th>
              <th className="px-4 py-2.5">MoSCoW</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sorted.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                  No projects yet.
                </td>
              </tr>
            ) : (
              sorted.map((p) => {
                const rank = rankMap.get(p.id);
                const eff = computeEfficiencyScore(p);
                const quad = getMatrixQuadrant(p);

                return (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-2.5 font-medium text-slate-900">{p.name}</td>
                    <td className="px-4 py-2.5 text-slate-500">
                      {p.value ?? '—'} / {p.effort ?? '—'} / {p.confidence ?? '—'}
                    </td>
                    <td className="px-4 py-2.5">
                      {eff !== null ? (
                        <span>
                          <span className="font-bold text-indigo-700">#{rank}</span>{' '}
                          <span className="text-slate-600">({eff})</span>
                        </span>
                      ) : (
                        <span className="text-slate-400">Unscored</span>
                      )}
                    </td>
                    <td className="px-4 py-2.5">
                      {quad ? (
                        <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-medium text-slate-700">
                          {MATRIX_QUADRANTS[quad].title}
                        </span>
                      ) : (
                        <span className="text-slate-400">Unplaced</span>
                      )}
                    </td>
                    <td className="px-4 py-2.5">
                      {p.moscowTag ? (
                        <span
                          className={`rounded-md border px-2 py-0.5 font-semibold ${MOSCOW_LABELS[p.moscowTag].badgeClass}`}
                        >
                          {MOSCOW_LABELS[p.moscowTag].label}
                        </span>
                      ) : (
                        <span className="text-slate-400">Untagged</span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
