import type { AppState } from '../types';
import { createProject } from './models';

const STORAGE_KEY = 'priem_workspace_v2';

export const DEFAULT_APP_STATE: AppState = {
  projects: [],
};

export function loadAppState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_APP_STATE;
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed || !Array.isArray(parsed.projects)) {
      return DEFAULT_APP_STATE;
    }
    return parsed;
  } catch {
    return DEFAULT_APP_STATE;
  }
}

export function saveAppState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function createSampleProjects(): AppState {
  return {
    projects: [
      createProject({
        name: 'SSO & SAML Enterprise Login',
        value: 5,
        effort: 3,
        confidence: 5,
        moscowTag: 'Must',
      }),
      createProject({
        name: 'Audit Log Export API',
        value: 4,
        effort: 2,
        confidence: 4,
        moscowTag: 'Should',
      }),
      createProject({
        name: 'AI Workflow Copilot',
        value: 5,
        effort: 5,
        confidence: 2,
        moscowTag: 'Could',
      }),
      createProject({
        name: 'Bulk CSV Permission Importer',
        value: 4,
        effort: 1,
        confidence: 5,
        moscowTag: 'Must',
      }),
      createProject({
        name: 'Legacy Billing Migration',
        value: null,
        effort: null,
        confidence: null,
        moscowTag: 'Wont',
      }),
    ],
  };
}
