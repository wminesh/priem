import type { AppState, Project } from '../types';
import {
  createBreakdownItem,
  createEmptyPlanning,
  createEmptyWhy,
  createProject,
} from './models';

const STORAGE_KEY = 'priem_workspace_v2';

export const DEFAULT_APP_STATE: AppState = {
  projects: [],
};

export function normalizeProject(raw: Partial<Project> & { name: string }): Project {
  const base = createProject(raw);
  return {
    ...base,
    dependencies: Array.isArray(raw.dependencies) ? raw.dependencies : [],
    why: {
      ...createEmptyWhy(),
      ...(raw.why ?? {}),
      beneficiaries: Array.isArray(raw.why?.beneficiaries) ? raw.why!.beneficiaries : [],
    },
    planning: {
      ...createEmptyPlanning(),
      ...(raw.planning ?? {}),
      stakeholders: Array.isArray(raw.planning?.stakeholders) ? raw.planning!.stakeholders : [],
    },
    breakdown: Array.isArray(raw.breakdown) ? raw.breakdown : [],
  };
}

export function loadAppState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_APP_STATE;
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed || !Array.isArray(parsed.projects)) {
      return DEFAULT_APP_STATE;
    }
    return {
      projects: parsed.projects.map(normalizeProject),
    };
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
  const ssoDiscovery = createBreakdownItem({
    title: 'Validate SAML IdP metadata flow',
    type: 'Discovery',
    size: 1,
    doneWhen: 'Okta & Azure AD test tenants verified',
    status: 'Done',
  });
  const ssoBuild = createBreakdownItem({
    title: 'Implement SAML 2.0 ACS & JIT provisioning',
    type: 'Build',
    size: 3,
    dependsOnId: ssoDiscovery.id,
    doneWhen: 'Enterprise orgs sign in via SSO',
    status: 'Doing',
  });

  return {
    projects: [
      createProject({
        name: 'SSO & SAML Enterprise Login',
        value: 5,
        effort: 3,
        confidence: 5,
        moscowTag: 'Must',
        why: {
          problemStatement:
            'Enterprise users struggle to access the product because they manage separate passwords, which leads to delays and support requests.',
          beneficiaries: ['Enterprise Users', 'Security', 'Support'],
          benefitSummary: 'Single-click corporate login and centralized offboarding.',
        },
        planning: {
          riskLevel: 'Medium',
          riskNote: 'Requires testing with customer Okta sandboxes.',
          stakeholders: ['Sales', 'Security', 'Engineering'],
          rationale: 'Unblocks Q4 enterprise renewals and new logos.',
        },
        breakdown: [ssoDiscovery, ssoBuild],
      }),
      createProject({
        name: 'Audit Log Export API',
        value: 4,
        effort: 2,
        confidence: 4,
        moscowTag: 'Should',
        dependencies: ['SSO & SAML Enterprise Login'],
        why: {
          problemStatement:
            'Security teams struggle to monitor tenant activity because audit events stay trapped in the UI, which leads to failed compliance reviews.',
          beneficiaries: ['Security', 'Admins'],
          benefitSummary: 'Automated SIEM ingestion without manual CSV pulls.',
        },
        planning: {
          riskLevel: 'Low',
          riskNote: 'Depends on SSO tenant identity mapping.',
          stakeholders: ['Security', 'Sales'],
          rationale: 'Low effort follow-on to SSO.',
        },
        breakdown: [],
      }),
      createProject({
        name: 'AI Workflow Copilot',
        value: 5,
        effort: 5,
        confidence: 2,
        moscowTag: 'Could',
        why: {
          problemStatement: '',
          beneficiaries: ['End Users'],
          benefitSummary: 'Faster workflow setup for non-technical admins.',
        },
        planning: {
          riskLevel: 'High',
          riskNote: 'Unproven accuracy and latency constraints.',
          stakeholders: ['Product', 'Engineering', 'Leadership'],
          rationale: 'Hold for discovery spike before committing build capacity.',
        },
        breakdown: [],
      }),
      createProject({
        name: 'Bulk CSV Permission Importer',
        value: 4,
        effort: 1,
        confidence: 5,
        moscowTag: 'Must',
        why: {
          problemStatement:
            'Workspace admins struggle to onboard 50+ users because roles must be assigned one by one, which leads to slow launches and support tickets.',
          beneficiaries: ['Admins', 'Support'],
          benefitSummary: 'Cuts onboarding setup from hours to minutes.',
        },
        planning: {
          riskLevel: 'Low',
          riskNote: '',
          stakeholders: ['Support', 'Engineering'],
          rationale: 'High ROI quick win.',
        },
        breakdown: [],
      }),
      createProject({
        name: 'Legacy Billing Migration',
        value: null,
        effort: null,
        confidence: null,
        moscowTag: 'Wont',
        dependencies: ['Ledger V2 Schema'],
        why: createEmptyWhy(),
        planning: {
          riskLevel: 'High',
          riskNote: 'Blocked on Ledger V2 Schema completion.',
          stakeholders: ['Finance', 'Engineering'],
          rationale: 'Defer until upstream schema lands.',
        },
        breakdown: [],
      }),
    ],
  };
}
