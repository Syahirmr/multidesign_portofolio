export const chapters = ['hero', 'workbench', 'projects', 'contact'] as const;
export const github = 'https://github.com/Syahirmr';
export const gumroad = 'https://stackwithhere.gumroad.com';

export interface Project {
  id: string;
  title: string;
  category: string;
  summary: string;
  metrics: [string, string][];
  link?: { url: string; label: string };
  imageSrc?: string;
}

export const projects: Project[] = [
  {
    id: 'siagabanjir',
    title: 'SiagaBanjir',
    category: 'Retrieval',
    summary: 'A flood preparedness chatbot for Indonesia. Each answer cites sources drawn from 54 passages by BNPB, BMKG, Kemenkes and the CDC.',
    metrics: [['Gold Hit@4 · EVAL_30', '87.5%'], ['Latency', '1.41 s'], ['Latency change', '−44.6%']],
    link: { url: github, label: 'GitHub profile' },
  },
  {
    id: 'n8n-guardrails',
    title: 'n8n Production Guardrails',
    category: 'Automation',
    summary: 'An operations kit for Gmail and Google Sheets. Repeated runs skip duplicate writes and send failed records to a dead-letter log.',
    metrics: [['Source', 'Gmail'], ['Destination', 'Sheets'], ['Sync', 'Idempotent']],
    link: { url: gumroad, label: 'Visit Gumroad' },
  },
  {
    id: 'gawean',
    title: 'Gawean',
    category: 'Android',
    summary: 'I led the team that built Gawean, an Android task manager that turns everyday tasks into a game. We used Flutter and Material Design 3.',
    metrics: [['Framework', 'Flutter'], ['Design', 'Material 3'], ['Role', 'Project lead']],
    link: { url: github, label: 'GitHub profile' },
  },
];

export const projectNumber = (index: number) => String(index + 1).padStart(2, '0');
