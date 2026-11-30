import { Trash2 } from 'lucide-react';
import type { Project } from '../types';
import {
  CONFIDENCE_LABELS,
  EFFORT_LABELS,
  VALUE_LABELS,
  computeEfficiencyScore,
  getRankedEfficiencyIds,
} from '../utils/models';
import { ScorePillGroup } from './ScorePillGroup';
import { ProjectCardTags } from './ProjectCardTags';

interface Props {
  projects: Project[];
  allProjects?: Project[];
  onUpdateProject: (id: string, updater: (p: Project) => Project) => void;
  onDeleteProject: (id: string) => void;
  onSelectProject: (id: string) => void;
}

export function EfficiencyPanel({
  projects,
  allProjects = projects,
  onUpdateProject,
  onDeleteProject,
  onSelectProject,
}: Props) {
  const rankMap = getRankedEfficiencyIds(allProjects);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Efficiency</h2>
          <p className="text-xs text-slate-500">Ranked by (Value × Confidence) ÷ Effort</p>
        </div>
        <span className="text-xs text-slate-500">
          {rankMap.size}/{projects.length} scored
        </span>
      </div>

      {projects.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 py-8 text-center text-xs text-slate-400">
          Paste a list above to start rating.
        </div>
      ) : (
        <div className="space-y-2.5">
          {projects.map((p) => {
            const rank = rankMap.get(p.id);
            const score = computeEfficiencyScore(p);

            return (
              <div
                key={p.id}
                onClick={() => onSelectProject(p.id)}
                className="cursor-pointer rounded-xl border border-slate-200 bg-slate-50/50 p-3 transition hover:border-indigo-300"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 flex-1 items-center gap-2">
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[11px] font-bold ${
                        rank !== undefined
                          ? 'bg-indigo-600 text-white'
                          : 'border border-dashed border-slate-300 bg-white text-slate-400'
                      }`}
                    >
                      {rank !== undefined ? `#${rank}` : '—'}
                    </span>
                    <input
                      type="text"
                      value={p.name}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) =>
                        onUpdateProject(p.id, (proj) => ({ ...proj, name: e.target.value }))
                      }
                      aria-label={`Project name ${p.name}`}
                      className="min-w-0 flex-1 rounded border border-transparent bg-transparent px-1 py-0.5 text-xs font-semibold text-slate-900 focus:border-indigo-300 focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                    <span className="text-xs font-bold text-slate-900">
                      {score !== null ? score : '—'}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteProject(p.id)}
                      className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      title="Delete project"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <ProjectCardTags project={p} />

                <div
                  onClick={(e) => e.stopPropagation()}
                  className="mt-2.5 space-y-1.5 border-t border-slate-200/70 pt-2"
                >
                  <ScorePillGroup
                    label="Value"
                    value={p.value}
                    labels={VALUE_LABELS}
                    activeClass="bg-emerald-600 text-white"
                    onChange={(val) =>
                      onUpdateProject(p.id, (proj) => ({ ...proj, value: val }))
                    }
                  />
                  <ScorePillGroup
                    label="Effort"
                    value={p.effort}
                    labels={EFFORT_LABELS}
                    activeClass="bg-amber-600 text-white"
                    onChange={(val) =>
                      onUpdateProject(p.id, (proj) => ({ ...proj, effort: val }))
                    }
                  />
                  <ScorePillGroup
                    label="Confidence"
                    value={p.confidence}
                    labels={CONFIDENCE_LABELS}
                    activeClass="bg-indigo-600 text-white"
                    onChange={(val) =>
                      onUpdateProject(p.id, (proj) => ({ ...proj, confidence: val }))
                    }
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
