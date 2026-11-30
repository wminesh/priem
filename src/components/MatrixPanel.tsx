import { useState } from 'react';
import { GripVertical, MoreVertical } from 'lucide-react';
import type { MatrixQuadrant, Project } from '../types';
import { MATRIX_QUADRANTS, getMatrixQuadrant } from '../utils/models';
import { ProjectCardTags } from './ProjectCardTags';

interface Props {
  projects: Project[];
  onUpdateProject: (id: string, updater: (p: Project) => Project) => void;
  onSelectProject: (id: string) => void;
}

const QUADRANT_ORDER: MatrixQuadrant[] = ['quick-wins', 'big-bets', 'fill-ins', 'time-sinks'];

export function MatrixPanel({ projects, onUpdateProject, onSelectProject }: Props) {
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const moveToQuadrant = (id: string, quadrant: MatrixQuadrant) => {
    const q = MATRIX_QUADRANTS[quadrant];
    const needsHighVal = quadrant === 'quick-wins' || quadrant === 'big-bets';
    const needsHighEff = quadrant === 'big-bets' || quadrant === 'time-sinks';

    onUpdateProject(id, (p) => ({
      ...p,
      value:
        p.value !== null && (needsHighVal ? p.value >= 4 : p.value < 4)
          ? p.value
          : q.defaultValue,
      effort:
        p.effort !== null && (needsHighEff ? p.effort >= 4 : p.effort < 4)
          ? p.effort
          : q.defaultEffort,
    }));
    setOpenMenuId(null);
  };

  const unscored = projects.filter((p) => getMatrixQuadrant(p) === null);

  const renderCard = (p: Project) => (
    <div
      key={p.id}
      draggable
      onClick={() => onSelectProject(p.id)}
      onDragStart={(e) => {
        setDraggedId(p.id);
        e.dataTransfer.setData('text/plain', p.id);
      }}
      onDragEnd={() => setDraggedId(null)}
      className="relative cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-2 shadow-2xs transition hover:border-indigo-300"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <GripVertical className="h-3.5 w-3.5 shrink-0 cursor-grab text-slate-300" />
          <div className="min-w-0">
            <div className="truncate text-xs font-medium text-slate-900">{p.name}</div>
            <div className="text-[10px] text-slate-500">
              V:{p.value ?? '—'} · E:{p.effort ?? '—'}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setOpenMenuId(openMenuId === p.id ? null : p.id);
          }}
          className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          title="Move to quadrant"
        >
          <MoreVertical className="h-3.5 w-3.5" />
        </button>
      </div>

      <ProjectCardTags project={p} />

      {openMenuId === p.id && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute right-1 top-8 z-20 w-36 rounded-xl border border-slate-200 bg-white p-1 shadow-lg"
        >
          {QUADRANT_ORDER.map((qId) => (
            <button
              key={qId}
              type="button"
              onClick={() => moveToQuadrant(p.id, qId)}
              className="block w-full rounded-lg px-2.5 py-1.5 text-left text-xs text-slate-700 hover:bg-indigo-50 hover:text-indigo-900"
            >
              {MATRIX_QUADRANTS[qId].title}
            </button>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
      <div className="mb-3">
        <h2 className="text-sm font-semibold text-slate-900">Value vs. Effort Matrix</h2>
        <p className="text-xs text-slate-500">
          4+ is High. Drag cards to update shared Value & Effort.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {QUADRANT_ORDER.map((qId) => {
          const q = MATRIX_QUADRANTS[qId];
          const items = projects.filter((p) => getMatrixQuadrant(p) === qId);

          return (
            <div
              key={qId}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const id = e.dataTransfer.getData('text/plain') || draggedId;
                if (id) moveToQuadrant(id, qId);
                setDraggedId(null);
              }}
              className={`min-h-[150px] rounded-xl border p-3 ${q.tone}`}
            >
              <div className="mb-2 flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-semibold text-slate-900">{q.title}</h3>
                  <p className="text-[10px] text-slate-600">{q.subtitle}</p>
                </div>
                <span className="rounded-full bg-white/80 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                  {items.length}
                </span>
              </div>
              <div className="space-y-1.5">
                {items.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-slate-300/70 py-5 text-center text-[11px] text-slate-400">
                    Drop here
                  </div>
                ) : (
                  items.map(renderCard)
                )}
              </div>
            </div>
          );
        })}
      </div>

      {unscored.length > 0 && (
        <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50/40 p-3">
          <div className="mb-2 text-xs font-medium text-amber-900">
            Unplaced ({unscored.length}) — set Value & Effort or drag into a quadrant
          </div>
          <div className="grid gap-1.5 sm:grid-cols-2">{unscored.map(renderCard)}</div>
        </div>
      )}
    </section>
  );
}
