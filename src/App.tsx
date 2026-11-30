import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Download, Layers, Plus, RotateCcw, Sparkles, Undo2, Upload, X } from 'lucide-react';
import type { AppState, Project, ViewFilters } from './types';
import { createProject, filterProjects } from './utils/models';
import { exportSnapshotJson, parseImportedFile } from './utils/importExport';
import {
  DEFAULT_APP_STATE,
  createSampleProjects,
  loadAppState,
  saveAppState,
} from './utils/storage';
import { EfficiencyPanel } from './components/EfficiencyPanel';
import { MatrixPanel } from './components/MatrixPanel';
import { MoscowPanel } from './components/MoscowPanel';
import { CompareSection } from './components/CompareSection';
import { ViewFilterBar } from './components/ViewFilterBar';
import { ProjectDrawer } from './components/ProjectDrawer';

export function App() {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [history, setHistory] = useState<AppState[]>([]);
  const [pasteText, setPasteText] = useState('');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [importBanner, setImportBanner] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [filters, setFilters] = useState<ViewFilters>({
    risk: 'all',
    dependencies: 'all',
    stakeholder: 'all',
  });

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  const commitState = useCallback((updater: (prev: AppState) => AppState) => {
    setState((prev) => {
      const next = updater(prev);
      if (next === prev) return prev;
      setHistory((h) => [...h.slice(-39), prev]);
      return next;
    });
  }, []);

  const handleUndo = useCallback(() => {
    setHistory((h) => {
      if (h.length === 0) return h;
      const previous = h[h.length - 1];
      setState(previous);
      return h.slice(0, -1);
    });
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        const tag = (e.target as HTMLElement)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        if (history.length > 0) {
          e.preventDefault();
          handleUndo();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [history.length, handleUndo]);

  const handlePasteAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const lines = pasteText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    if (lines.length === 0) return;

    const existing = new Set(state.projects.map((p) => p.name.trim().toLowerCase()));
    const added: Project[] = [];

    for (const line of lines) {
      const key = line.toLowerCase();
      if (!existing.has(key)) {
        existing.add(key);
        added.push(createProject({ name: line }));
      }
    }

    if (added.length > 0) {
      commitState((prev) => ({
        ...prev,
        projects: [...prev.projects, ...added],
      }));
    }
    setPasteText('');
  };

  const handleUpdateProject = (id: string, updater: (p: Project) => Project) => {
    commitState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === id ? updater(p) : p)),
    }));
  };

  const handleDeleteProject = (id: string) => {
    commitState((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== id),
    }));
  };

  const handleLoadSample = () => {
    commitState(() => createSampleProjects());
  };

  const handleClear = () => {
    if (state.projects.length === 0) return;
    commitState(() => DEFAULT_APP_STATE);
    setSelectedProjectId(null);
  };

  const handleSaveSnapshot = () => {
    const json = exportSnapshotJson(state);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'priem-decisions.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const content = await file.text();
      const imported = parseImportedFile(file.name, content);
      commitState(() => ({ projects: imported }));
      setSelectedProjectId(null);
      setImportBanner({
        type: 'success',
        message: `Imported ${imported.length} project${imported.length === 1 ? '' : 's'} from ${file.name}.`,
      });
    } catch (err) {
      setImportBanner({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to import file.',
      });
    }
  };

  const filteredProjects = useMemo(
    () => filterProjects(state.projects, filters, state.projects),
    [state.projects, filters]
  );

  const selectedProject =
    state.projects.find((p) => p.id === selectedProjectId) ?? null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
              <Layers className="h-4 w-4" />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight text-slate-900">Priem</h1>
              <p className="text-[11px] text-slate-500">
                {state.projects.length} project{state.projects.length === 1 ? '' : 's'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,.csv,application/json,text/csv"
              onChange={handleImportFile}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
              title="Import saved JSON snapshot or Priem CSV"
            >
              <Upload className="h-3.5 w-3.5" />
              Import
            </button>

            <button
              type="button"
              onClick={handleSaveSnapshot}
              disabled={state.projects.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              title="Save lossless JSON snapshot of all decisions & metadata"
            >
              <Download className="h-3.5 w-3.5 text-slate-600" />
              Save JSON
            </button>

            <button
              type="button"
              onClick={handleLoadSample}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
              Load sample
            </button>

            <button
              type="button"
              onClick={handleUndo}
              disabled={history.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              title="Undo (Cmd/Ctrl+Z)"
            >
              <Undo2 className="h-3.5 w-3.5" />
              Undo{history.length > 0 ? ` (${history.length})` : ''}
            </button>

            {state.projects.length > 0 && (
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Clear
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] space-y-5 px-4 py-5 sm:px-6">
        {importBanner && (
          <div
            className={`flex items-center justify-between gap-2 rounded-xl border px-4 py-2.5 text-xs ${
              importBanner.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-rose-200 bg-rose-50 text-rose-800'
            }`}
          >
            <span>{importBanner.message}</span>
            <button
              type="button"
              onClick={() => setImportBanner(null)}
              className="rounded p-0.5 hover:bg-black/5"
              aria-label="Dismiss message"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Direct Paste Input */}
        <form
          onSubmit={handlePasteAdd}
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label
                htmlFor="paste-list"
                className="block text-xs font-semibold text-slate-800"
              >
                Paste projects (one per line)
              </label>
              <textarea
                id="paste-list"
                rows={3}
                value={pasteText}
                onChange={(e) => setPasteText(e.target.value)}
                placeholder={'SSO & SAML Enterprise Login\nAudit Log Export API\nAI Workflow Copilot'}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 p-2.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            <button
              type="submit"
              disabled={!pasteText.trim()}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-40"
            >
              <Plus className="h-3.5 w-3.5" />
              Add to list
            </button>
          </div>
        </form>

        {/* Global Filter Bar above all views */}
        <ViewFilterBar
          filters={filters}
          projects={state.projects}
          filteredCount={filteredProjects.length}
          onChange={setFilters}
        />

        {/* All 3 Model Variations on One Screen */}
        <div className="grid gap-5 xl:grid-cols-3">
          <EfficiencyPanel
            projects={filteredProjects}
            allProjects={state.projects}
            onUpdateProject={handleUpdateProject}
            onDeleteProject={handleDeleteProject}
            onSelectProject={setSelectedProjectId}
          />
          <MatrixPanel
            projects={filteredProjects}
            onUpdateProject={handleUpdateProject}
            onSelectProject={setSelectedProjectId}
          />
          <MoscowPanel
            projects={filteredProjects}
            onUpdateProject={handleUpdateProject}
            onSelectProject={setSelectedProjectId}
          />
        </div>

        {/* Integrated Compare & Leadership Summary */}
        <CompareSection
          projects={filteredProjects}
          allProjects={state.projects}
          onSelectProject={setSelectedProjectId}
        />
      </main>

      <ProjectDrawer
        project={selectedProject}
        allProjects={state.projects}
        onClose={() => setSelectedProjectId(null)}
        onUpdateProject={handleUpdateProject}
        onDeleteProject={handleDeleteProject}
      />
    </div>
  );
}

export default App;
