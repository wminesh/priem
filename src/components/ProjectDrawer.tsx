import { useState, useEffect } from 'react';
import {
  AlertTriangle,
  Download,
  ListChecks,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type {
  BreakdownItemStatus,
  BreakdownItemType,
  Project,
  RiskLevel,
} from '../types';
import {
  BENEFICIARY_OPTIONS,
  BREAKDOWN_TYPES,
  STAKEHOLDER_OPTIONS,
  createBreakdownItem,
  createStarterBreakdown,
  getBreakdownRollup,
  getMissingDependencies,
} from '../utils/models';
import { downloadCsv, exportBreakdownToCsv } from '../utils/csvExport';

type DrawerTab = 'why' | 'planning' | 'breakdown';

interface Props {
  project: Project | null;
  allProjects: Project[];
  onClose: () => void;
  onUpdateProject: (id: string, updater: (p: Project) => Project) => void;
  onDeleteProject: (id: string) => void;
}

export function ProjectDrawer({
  project,
  allProjects,
  onClose,
  onUpdateProject,
  onDeleteProject,
}: Props) {
  const [tab, setTab] = useState<DrawerTab>('why');
  const [depInput, setDepInput] = useState('');
  const [customBeneficiary, setCustomBeneficiary] = useState('');
  const [customStakeholder, setCustomStakeholder] = useState('');
  const [pasteItems, setPasteItems] = useState('');

  useEffect(() => {
    setDepInput(project ? project.dependencies.join(', ') : '');
    setPasteItems('');
  }, [project?.id]);

  if (!project) return null;

  const missingDeps = getMissingDependencies(project, allProjects);
  const rollup = getBreakdownRollup(project);

  const toggleChip = (
    list: string[],
    value: string,
    onSave: (next: string[]) => void
  ) => {
    const exists = list.includes(value);
    onSave(exists ? list.filter((x) => x !== value) : [...list, value]);
  };

  const handleAddCustomBeneficiary = (e: React.FormEvent) => {
    e.preventDefault();
    const val = customBeneficiary.trim();
    if (!val || project.why.beneficiaries.includes(val)) return;
    onUpdateProject(project.id, (p) => ({
      ...p,
      why: { ...p.why, beneficiaries: [...p.why.beneficiaries, val] },
    }));
    setCustomBeneficiary('');
  };

  const handleAddCustomStakeholder = (e: React.FormEvent) => {
    e.preventDefault();
    const val = customStakeholder.trim();
    if (!val || project.planning.stakeholders.includes(val)) return;
    onUpdateProject(project.id, (p) => ({
      ...p,
      planning: { ...p.planning, stakeholders: [...p.planning.stakeholders, val] },
    }));
    setCustomStakeholder('');
  };

  const handlePasteBreakdown = (e: React.FormEvent) => {
    e.preventDefault();
    const lines = pasteItems
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;

    const added = lines.map((title) => createBreakdownItem({ title }));
    onUpdateProject(project.id, (p) => ({
      ...p,
      breakdown: [...p.breakdown, ...added],
    }));
    setPasteItems('');
  };

  const handlePrefillStarter = () => {
    const starter = createStarterBreakdown();
    onUpdateProject(project.id, (p) => ({
      ...p,
      breakdown: [...p.breakdown, ...starter],
    }));
  };

  const handleExportBreakdown = () => {
    const csv = exportBreakdownToCsv([project]);
    const slug = project.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    downloadCsv(`${slug}-breakdown.csv`, csv);
  };

  const allBeneficiaryChoices = Array.from(
    new Set([...BENEFICIARY_OPTIONS, ...project.why.beneficiaries])
  );
  const allStakeholderChoices = Array.from(
    new Set([...STAKEHOLDER_OPTIONS, ...project.planning.stakeholders])
  );

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/30 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-2xl flex-col border-l border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="border-b border-slate-200 px-6 py-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600">
                Project Details
              </span>
              <input
                type="text"
                value={project.name}
                onChange={(e) =>
                  onUpdateProject(project.id, (p) => ({ ...p, name: e.target.value }))
                }
                className="mt-0.5 w-full rounded-md border border-transparent px-1 py-0.5 text-base font-semibold text-slate-900 hover:border-slate-200 focus:border-indigo-400 focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Close side panel"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* 3 Tabs */}
          <div className="mt-3 flex gap-1.5">
            {(
              [
                { id: 'why', label: 'Why' },
                { id: 'planning', label: 'Planning' },
                {
                  id: 'breakdown',
                  label: `Breakdown${rollup.total > 0 ? ` (${rollup.doneCount}/${rollup.total})` : ''}`,
                },
              ] as { id: DrawerTab; label: string }[]
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  tab === t.id
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {tab === 'why' && (
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-slate-800">
                  Problem statement
                </label>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Template: <span className="italic">[User] struggles to [task] because [cause], which leads to [impact].</span>
                </p>
                <textarea
                  rows={3}
                  value={project.why.problemStatement}
                  onChange={(e) =>
                    onUpdateProject(project.id, (p) => ({
                      ...p,
                      why: { ...p.why, problemStatement: e.target.value },
                    }))
                  }
                  placeholder="Example: Enterprise users struggle to access the product because they manage separate passwords, which leads to delays and support requests."
                  className="mt-1.5 w-full rounded-xl border border-slate-200 p-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-800">
                  Who benefits (Beneficiaries)
                </label>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Who gains value from this project (kept separate from Planning stakeholders).
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {allBeneficiaryChoices.map((b) => {
                    const active = project.why.beneficiaries.includes(b);
                    return (
                      <button
                        key={b}
                        type="button"
                        onClick={() =>
                          toggleChip(project.why.beneficiaries, b, (next) =>
                            onUpdateProject(project.id, (p) => ({
                              ...p,
                              why: { ...p.why, beneficiaries: next },
                            }))
                          )
                        }
                        className={`rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                          active
                            ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {b}
                      </button>
                    );
                  })}
                </div>
                <form onSubmit={handleAddCustomBeneficiary} className="mt-2 flex gap-2">
                  <input
                    type="text"
                    value={customBeneficiary}
                    onChange={(e) => setCustomBeneficiary(e.target.value)}
                    placeholder="Add custom beneficiary..."
                    className="flex-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs focus:border-indigo-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!customBeneficiary.trim()}
                    className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                  >
                    Add
                  </button>
                </form>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-800">
                  How they benefit
                </label>
                <textarea
                  rows={2}
                  value={project.why.benefitSummary}
                  onChange={(e) =>
                    onUpdateProject(project.id, (p) => ({
                      ...p,
                      why: { ...p.why, benefitSummary: e.target.value },
                    }))
                  }
                  placeholder="Expected outcome or measurable improvement..."
                  className="mt-1.5 w-full rounded-xl border border-slate-200 p-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                />
              </div>
            </div>
          )}

          {tab === 'planning' && (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-800">Risk level</label>
                  <div className="mt-1.5 flex gap-1.5">
                    {(['Low', 'Medium', 'High'] as RiskLevel[]).map((lvl) => {
                      const active = project.planning.riskLevel === lvl;
                      return (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() =>
                            onUpdateProject(project.id, (p) => ({
                              ...p,
                              planning: {
                                ...p.planning,
                                riskLevel: active ? null : lvl,
                              },
                            }))
                          }
                          className={`flex-1 rounded-lg border py-1.5 text-xs font-semibold transition ${
                            active
                              ? lvl === 'High'
                                ? 'border-rose-500 bg-rose-50 text-rose-800'
                                : lvl === 'Medium'
                                ? 'border-amber-500 bg-amber-50 text-amber-800'
                                : 'border-emerald-500 bg-emerald-50 text-emerald-800'
                              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          {lvl}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-800">
                    Dependencies (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={depInput}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setDepInput(raw);
                      const deps = raw
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean);
                      onUpdateProject(project.id, (p) => ({ ...p, dependencies: deps }));
                    }}
                    placeholder="e.g. SSO & SAML Enterprise Login"
                    className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              {missingDeps.length > 0 && (
                <div className="flex items-center gap-1.5 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  <span>Missing dependency in workspace: {missingDeps.join(', ')}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-800">Risk note</label>
                <textarea
                  rows={2}
                  value={project.planning.riskNote}
                  onChange={(e) =>
                    onUpdateProject(project.id, (p) => ({
                      ...p,
                      planning: { ...p.planning, riskNote: e.target.value },
                    }))
                  }
                  placeholder="Key delivery, security, or scope risks..."
                  className="mt-1.5 w-full rounded-xl border border-slate-200 p-2.5 text-xs focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-800">
                  Stakeholders (who decides or contributes)
                </label>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {allStakeholderChoices.map((s) => {
                    const active = project.planning.stakeholders.includes(s);
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() =>
                          toggleChip(project.planning.stakeholders, s, (next) =>
                            onUpdateProject(project.id, (p) => ({
                              ...p,
                              planning: { ...p.planning, stakeholders: next },
                            }))
                          )
                        }
                        className={`rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                          active
                            ? 'border-indigo-500 bg-indigo-50 text-indigo-800'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {s}
                      </button>
                    );
                  })}
                </div>
                <form onSubmit={handleAddCustomStakeholder} className="mt-2 flex gap-2">
                  <input
                    type="text"
                    value={customStakeholder}
                    onChange={(e) => setCustomStakeholder(e.target.value)}
                    placeholder="Add custom stakeholder..."
                    className="flex-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs focus:border-indigo-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!customStakeholder.trim()}
                    className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                  >
                    Add
                  </button>
                </form>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-800">Rationale</label>
                <textarea
                  rows={2}
                  value={project.planning.rationale}
                  onChange={(e) =>
                    onUpdateProject(project.id, (p) => ({
                      ...p,
                      planning: { ...p.planning, rationale: e.target.value },
                    }))
                  }
                  placeholder="Why prioritize or defer this now..."
                  className="mt-1.5 w-full rounded-xl border border-slate-200 p-2.5 text-xs focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>
          )}

          {tab === 'breakdown' && (
            <div className="space-y-4">
              {/* Rollup & Handoff Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="flex items-center gap-2 text-xs text-slate-700">
                  <ListChecks className="h-4 w-4 text-indigo-600" />
                  <span>
                    <strong>{rollup.total}</strong> items ·{' '}
                    <strong>
                      {rollup.doneCount}/{rollup.total}
                    </strong>{' '}
                    done · <strong>{rollup.openDepsCount}</strong> open dep
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePrefillStarter}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
                  >
                    <Sparkles className="h-3 w-3 text-indigo-600" />
                    Prefill starter checklist
                  </button>
                  <button
                    type="button"
                    onClick={handleExportBreakdown}
                    disabled={project.breakdown.length === 0}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-slate-800 disabled:opacity-40"
                  >
                    <Download className="h-3 w-3" />
                    Export CSV
                  </button>
                </div>
              </div>

              <p className="text-[11px] text-slate-500">
                Item sizes (1–5) stay separate from project-level Effort scores.
              </p>

              {/* Paste one item per line */}
              <form onSubmit={handlePasteBreakdown} className="flex gap-2">
                <textarea
                  rows={2}
                  value={pasteItems}
                  onChange={(e) => setPasteItems(e.target.value)}
                  placeholder="Paste engineering items (one per line)..."
                  className="flex-1 rounded-xl border border-slate-200 p-2.5 text-xs focus:border-indigo-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!pasteItems.trim()}
                  className="inline-flex shrink-0 items-center gap-1 self-end rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-40"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add items
                </button>
              </form>

              {/* Child items */}
              {project.breakdown.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 py-8 text-center text-xs text-slate-400">
                  No engineering items yet. Paste lines above or prefill the starter checklist.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {project.breakdown.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-slate-200 bg-white p-3 shadow-2xs space-y-2"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={item.title}
                          onChange={(e) =>
                            onUpdateProject(project.id, (p) => ({
                              ...p,
                              breakdown: p.breakdown.map((b) =>
                                b.id === item.id ? { ...b, title: e.target.value } : b
                              ),
                            }))
                          }
                          className="flex-1 rounded border border-transparent px-1.5 py-0.5 text-xs font-semibold text-slate-900 hover:border-slate-200 focus:border-indigo-400 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateProject(project.id, (p) => ({
                              ...p,
                              breakdown: p.breakdown
                                .filter((b) => b.id !== item.id)
                                .map((b) =>
                                  b.dependsOnId === item.id ? { ...b, dependsOnId: null } : b
                                ),
                            }))
                          }
                          className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          title="Remove item"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                        <select
                          value={item.type}
                          onChange={(e) =>
                            onUpdateProject(project.id, (p) => ({
                              ...p,
                              breakdown: p.breakdown.map((b) =>
                                b.id === item.id
                                  ? { ...b, type: e.target.value as BreakdownItemType }
                                  : b
                              ),
                            }))
                          }
                          className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] text-slate-700"
                        >
                          {BREAKDOWN_TYPES.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>

                        <select
                          value={item.size}
                          onChange={(e) =>
                            onUpdateProject(project.id, (p) => ({
                              ...p,
                              breakdown: p.breakdown.map((b) =>
                                b.id === item.id
                                  ? { ...b, size: Number(e.target.value) as 1 | 2 | 3 | 4 | 5 }
                                  : b
                              ),
                            }))
                          }
                          className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] text-slate-700"
                        >
                          {[1, 2, 3, 4, 5].map((n) => (
                            <option key={n} value={n}>
                              Size {n}
                            </option>
                          ))}
                        </select>

                        <select
                          value={item.dependsOnId ?? ''}
                          onChange={(e) =>
                            onUpdateProject(project.id, (p) => ({
                              ...p,
                              breakdown: p.breakdown.map((b) =>
                                b.id === item.id
                                  ? { ...b, dependsOnId: e.target.value || null }
                                  : b
                              ),
                            }))
                          }
                          className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] text-slate-700"
                        >
                          <option value="">No dependency</option>
                          {project.breakdown
                            .filter((other) => other.id !== item.id)
                            .map((other) => (
                              <option key={other.id} value={other.id}>
                                After: {other.title}
                              </option>
                            ))}
                        </select>

                        <select
                          value={item.status}
                          onChange={(e) =>
                            onUpdateProject(project.id, (p) => ({
                              ...p,
                              breakdown: p.breakdown.map((b) =>
                                b.id === item.id
                                  ? { ...b, status: e.target.value as BreakdownItemStatus }
                                  : b
                              ),
                            }))
                          }
                          className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] text-slate-700"
                        >
                          <option value="To do">To do</option>
                          <option value="Doing">Doing</option>
                          <option value="Done">Done</option>
                        </select>
                      </div>

                      <input
                        type="text"
                        value={item.doneWhen}
                        onChange={(e) =>
                          onUpdateProject(project.id, (p) => ({
                            ...p,
                            breakdown: p.breakdown.map((b) =>
                              b.id === item.id ? { ...b, doneWhen: e.target.value } : b
                            ),
                          }))
                        }
                        placeholder="Done when (one short line)..."
                        className="w-full rounded-lg border border-slate-200 bg-slate-50/50 px-2.5 py-1 text-[11px] text-slate-700 focus:border-indigo-400 focus:bg-white focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-200 px-6 py-3.5">
          <button
            type="button"
            onClick={() => {
              onDeleteProject(project.id);
              onClose();
            }}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete project
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
