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
  preview?: { file: string; beats: [string, string, string] };
}

export const projects: Project[] = [
  {
    id: 'siagabanjir',
    title: 'SiagaBanjir',
    category: 'Retrieval',
    summary: 'A flood preparedness chatbot for Indonesia. It retrieves answers from 54 passages from BNPB, BMKG, Kemenkes and the CDC.',
    metrics: [['Gold Hit@4 · EVAL_30', '87.5%'], ['Latency', '1.41 s'], ['Latency change', '−44.6%']],
    link: { url: github, label: 'GitHub profile' },
    preview: { file: 'siagabanjir', beats: ['Ask about flooding', 'Retrieve official guidance', 'Answer with sources'] },
  },
  {
    id: 'n8n-guardrails',
    title: 'n8n Production Guardrails',
    category: 'Automation',
    summary: 'An operations kit for Gmail and Google Sheets. Repeated runs skip duplicate writes and send failed records to a dead-letter log.',
    metrics: [['Source', 'Gmail'], ['Destination', 'Sheets'], ['Sync', 'Idempotent']],
    link: { url: gumroad, label: 'Visit Gumroad' },
    preview: { file: 'n8n-guardrails', beats: ['Read from Gmail', 'Check for duplicates', 'Write to Sheets or log the failure'] },
  },
  {
    id: 'gawean',
    title: 'Gawean',
    category: 'Android',
    summary: 'I led the team building a gamified task manager for Android with Flutter and Material Design 3. Package: com.syahirmr.gawean.',
    metrics: [['Framework', 'Flutter'], ['Design', 'Material 3'], ['Role', 'Project lead']],
    link: { url: github, label: 'GitHub profile' },
    preview: { file: 'gawean', beats: ['Plan a task', 'Complete it', 'Track progress'] },
  },
  {
    id: 'kapita-selekta',
    title: 'Kapita Selekta AI Agent',
    category: 'Experiment',
    summary: 'A course exploration of how AI agents can break a task into steps.',
    metrics: [],
  },
  {
    id: 'remotion-3d-lab',
    title: 'Remotion / 3D Lab',
    category: 'Experiment',
    summary: 'The motion study behind this portfolio, combining rendered project previews with a scroll driven 3D camera.',
    metrics: [],
  },
];

export const projectNumber = (index: number) => String(index + 1).padStart(2, '0');
export const previewUrl = (project: Project) => project.preview && '/previews/' + project.preview.file + '.mp4';
