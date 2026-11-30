import { useState } from 'react';
import { GripVertical, MoreVertical } from 'lucide-react';
import type { MoscowTag, Project } from '../types';
import { MOSCOW_LABELS } from '../utils/models';
import { ProjectCardTags } from './ProjectCardTags';

interface Props {
  projects: Project[];
  onUpdateProject: (id: string, updater: (p: Project) => Project) => void;
  onSelectProject: (id: string) => void;
}

const TAG_ORDER: MoscowTag[] = ['Must', 'Should', 'Could', 'Wont'];

export function MoscowPanel({ projects, onUpdateProject, onSelectProject }: Props) {
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const assignTag = (id: string, tag: MoscowTag) => {
    onUpdateProject(id, (p) => ({ ...p, moscowTag: tag }));
    setOpenMenuId(null);
  };

  const untagged = projects.filter((p) => p.moscowTag === null);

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
          <span className="truncate text-xs font-medium text-slate-900">{p.name}</span>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setOpenMenuId(openMenuId === p.id ? null : p.id);
          }}
          className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          title="Assign MoSCoW tag"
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
          {TAG_ORDER.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => assignTag(p.id, tag)}
              className="block w-full rounded-lg px-2.5 py-1.5 text-left text-xs text-slate-700 hover:bg-indigo-50 hover:text-indigo-900"
            >
              {MOSCOW_LABELS[tag].label}
            </button>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
      <div className="mb-3">
        <h2 className="text-sm font-semibold text-slate-900">MoSCoW</h2>
        <p className="text-xs text-slate-500">Drag cards or use the menu to group priorities.</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {TAG_ORDER.map((tag) => {
          const items = projects.filter((p) => p.moscowTag === tag);
          const meta = MOSCOW_LABELS[tag];

          return (
            <div
              key={tag}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const id = e.dataTransfer.getData('text/plain') || draggedId;
                if (id) assignTag(id, tag);
                setDraggedId(null);
              }}
              className="min-h-[150px] rounded-xl border border-slate-200 bg-slate-50/70 p-3"
            >
              <div className="mb-2 flex items-center justify-between">
                <span className={`rounded-md border px-2 py-0.5 text-xs font-semibold ${meta.badgeClass}`}>
                  {meta.label}
                </span>
                <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                  {items.length}
                </span>
              </div>
              <div className="space-y-1.5">
                {items.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-slate-300 py-5 text-center text-[11px] text-slate-400">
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

      {untagged.length > 0 && (
        <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50/40 p-3">
          <div className="mb-2 text-xs font-medium text-amber-900">
            Untagged ({untagged.length}) — drag or assign a bucket
          </div>
          <div className="grid gap-1.5 sm:grid-cols-2">{untagged.map(renderCard)}</div>
        </div>
      )}
    </section>
  );
}
