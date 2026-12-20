export const chapters = ['hero', 'workbench', 'projects', 'contact'] as const;
export const github = 'https://github.com/Syahirmr';
export const gumroad = 'https://stackwithhere.gumroad.com';

export type ProjectIndex = 0 | 1 | 2;
export interface Project {
  title: string;
  category: string;
  summary: string;
  metrics: [string, string][];
  url: string;
  cta: string;
  videoSrc?: string;
}

export const projects: [Project, Project, Project] = [
  {
    title: 'SiagaBanjir',
    category: 'Retrieval / AI',
    summary: 'A flood preparedness chatbot for Indonesia. It retrieves answers from 54 passages from BNPB, BMKG, Kemenkes and the CDC.',
    metrics: [['Gold Hit@4 · EVAL_30', '87.5%'], ['Latency', '1.41 s'], ['Latency change', '−44.6%']],
    url: github, cta: 'GitHub profile',
  },
  {
    title: 'n8n Production Guardrails',
    category: 'Workflow automation',
    summary: 'An operations kit for Gmail and Google Sheets. Repeated runs skip duplicate writes and send failed records to a dead-letter log.',
    metrics: [['Source', 'Gmail'], ['Destination', 'Sheets'], ['Sync', 'Idempotent']],
    url: gumroad, cta: 'Visit Gumroad',
  },
  {
    title: 'Gawean',
    category: 'Android / Mobile',
    summary: 'I led the team building a gamified task manager for Android with Flutter and Material Design 3. Package: com.syahirmr.gawean.',
    metrics: [['Framework', 'Flutter'], ['Design', 'Material 3'], ['Role', 'Project lead']],
    url: github, cta: 'GitHub profile',
  },
];
