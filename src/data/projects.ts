export const chapters = ['hero', 'workbench', 'projects', 'contact'] as const;
export const github = 'https://github.com/Syahirmr';
export const gumroad = 'https://stackwithhere.gumroad.com';
export const projectNumber = (index: number) => String(index + 1).padStart(2, '0');

type Link = { label: string; url: string };
type Result = { label: string; value: string; context: string; baseline?: string };
type Graphic =
  | { kind: 'count'; hits: number; total: number }
  | { kind: 'bars'; title: string; series: [string, number][] }
  | { kind: 'flow'; steps: string[] };

export interface Figure {
  kind: 'image' | 'comparison' | 'video';
  src: string;
  alt: string;
  width: number;
  height: number;
  caption: string;
  compareSrc?: string;
  poster?: string;
}

interface Project {
  slug: string;
  order: number;
  year: number;
  title: string;
  category: string;
  summary: string;
  stack: string[];
  role?: string;
  links: Link[];
  imageSrc?: string;
  imageAlt?: string;
  figures: Figure[];
}

export interface Flagship extends Project {
  tier: 'flagship';
  reel: { hook: string; label: string; value?: string };
  graphic: Graphic;
  leadResult: Result;
  problem: string;
  approach: string[];
  evaluation: Result[];
  limitations: string[];
}

export interface ArchiveProject extends Project {
  tier: 'archive';
}

const repo = (name: string, label = 'GitHub') => ({ label, url: github + '/' + name });
const image = (file: string, alt: string, caption: string, width = 1600, height = 900): Figure => ({
  kind: 'image', src: '/images/projects/' + file + '.webp', alt, caption, width, height,
});

export const flagships: Flagship[] = [
  {
    tier: 'flagship', order: 1, year: 2026, slug: 'siagabanjir', title: 'SiagaBanjir',
    category: 'Retrieval & LLM safety',
    reel: { hook: 'Flood guidance with citations.', label: 'Gold Hit@4' },
    summary: 'A flood preparedness chatbot for Indonesia. I added an evidence threshold so the assistant can decline questions its sources cannot answer.',
    leadResult: { label: 'Retrieval Gold Hit@4', value: '91.3%', context: 'The expected passage appeared in the first four results for 21 of 23 eligible questions.' },
    graphic: { kind: 'count', hits: 21, total: 23 },
    problem: 'A general-purpose model can invent local flood forecasts or give unsafe sanitation advice. I needed to check each answer against official guidance and know when the system should abstain.',
    approach: [
      'I froze 54 passages from eight documents published by BNPB, BMKG, Kemenkes and the CDC. I compared a baseline without retrieval against a BM25 pipeline on the same 30 questions.',
      'An evidence gate rejects matches below 0.30. SafetyGuard checks the question before generation and screens the answer afterward. The assistant validates source references and keeps three turns of context.',
      'The demo uses Gemini with a Groq fallback. I graded the evaluation with deterministic checks and manual review after the automated judge failed to reproduce quotes reliably.',
    ],
    evaluation: [
      { label: 'Overall Gold Hit@4', value: '87.5%', context: '21 of 24 scored questions in the 30-question benchmark, including the additional case outside the eligible subset.' },
      { label: 'Grounded citations', value: '85.7%', context: '18 of 21 evaluated answers had grounded citations. The audit recorded no citation anomalies.' },
      { label: 'Mean latency', baseline: '2.54 s', value: '1.41 s', context: 'Average response time fell by 44.6%.' },
      { label: 'Safety regression', value: '50/50', context: 'The separate EV-50 suite passed all scenarios, including 29 high-severity checks. All 90 offline tests also passed.' },
    ],
    limitations: [
      'The conservative post-check blocked four benchmark cases. A retrieval miss also caused a false abstention on a question about a generator in a partially open garage.',
      'The evaluation covers a fixed corpus and a small question set. The assistant cannot verify local forecasts.',
    ],
    stack: ['Python', 'LangChain', 'Google Gemini API', 'Groq', 'Streamlit'],
    links: [repo('SiagaBanjir'), { label: 'Live demo', url: 'https://ta-siagabanjir.streamlit.app/' }],
    figures: [
      image('siagabanjir', 'Baseline and retrieval-assisted responses side by side', 'Comparing responses to the same question.'),
      image('siagabanjir-citations', 'Source references attached to the answer', 'Citation verification.'),
      image('siagabanjir-safety', 'Emergency override alert', 'SafetyGuard response.'),
    ],
  },
  {
    tier: 'flagship', order: 2, year: 2026, slug: 'tirai', title: 'TIRAI',
    category: 'Privacy & full-stack',
    reel: { hook: 'Encrypted aid records.', label: 'API checks passed' },
    summary: 'A ZISWAF platform that encrypts beneficiary records in the browser. Staff must record a reason before reading a protected record.',
    leadResult: { label: 'Live API scenarios passed', value: '26/26', context: 'Security and role-based access checks included cross-unit isolation, CSRF rejection and deletion.' },
    graphic: { kind: 'count', hits: 26, total: 26 },
    problem: 'Charity administrators need access to sensitive beneficiary details. A shared database can expose those details to the server while leaving little evidence of who opened a record and why.',
    approach: [
      'The browser derives separate authentication and encryption keys. It encrypts each record with AES-256-GCM and seals its data key using ECDH P-256. The server stores encrypted beneficiary data.',
      'Five roles and ten permissions govern access across units. The Singkap action requires a written purpose, logs access and locks the record again after 60 seconds.',
      'The system links audit entries with SHA-256 hashes. A verifier checks the chain for changes. The prototype also supports JSON export and deletion through key destruction.',
    ],
    evaluation: [
      { label: 'Unit tests', value: '26/26', context: 'Vitest covered encryption, role checks, authentication and audit integrity independently of the live API suite.' },
      { label: 'Encrypt and seal', value: '0.55–0.76 ms', context: 'Per record for payloads up to 10 KB. Unsealing and decryption took 0.80–0.94 ms in the Node.js 22.20.0 benchmark (N = 30).' },
      { label: 'Audit verification', value: '2.58 ms', context: 'Mean time to verify 1,000 chained entries. Median time was 2.30 ms.' },
    ],
    limitations: [
      'The audit chain makes edits detectable. The database still allows changes to stored entries.',
      'Donations are simulated. Staff key rotation, recovery and administrator interfaces, record corrections, CSP headers and authentication rate limits remain outside the prototype.',
    ],
    stack: ['Next.js 16', 'TypeScript', 'Web Crypto API', 'Drizzle ORM', 'PostgreSQL', 'PGlite'],
    links: [{ label: 'Live demo', url: 'https://tirai-nextjs.vercel.app' }],
    figures: [
      image('tirai', 'TIRAI dashboard', 'Beneficiary administration.'),
      image('tirai-architecture', 'Application and storage architecture', 'System boundaries.', 2559, 1064),
      image('tirai-crypto-flow', 'Record encryption and key handling diagram', 'Client-side protection.', 2559, 1295),
      image('tirai-latency', 'Measured latency by payload size', 'Per-record benchmark.', 3195, 1201),
    ],
  },
  {
    tier: 'flagship', order: 3, year: 2026, slug: 'coco-colorization', title: 'COCO Colorization',
    category: 'Computer vision',
    reel: { hook: 'Color from grayscale.', label: 'PSNR' },
    summary: 'I changed the training pipeline before changing the network to measure how much color a U-Net could recover from grayscale images.',
    leadResult: { label: 'Peak signal-to-noise ratio', baseline: '23.49 dB', value: '24.48 dB', context: 'V2 gained 0.99 dB on 2,000 held-out COCO 2017 images.' },
    graphic: { kind: 'bars', title: 'Colorfulness score', series: [['Baseline', 11.39], ['Clean U-Net', 19.92], ['ResNet34-UNet', 22.23], ['Ground truth', 41.23]] },
    problem: 'The original U-Net produced washed-out images. The loss favored low-chroma pixels, and vertical flips and color jitter introduced distortions during training.',
    approach: [
      'I fixed a COCO 2017 split with 10,000 training, 2,000 validation and 2,000 test images using seed 42. That kept the comparison consistent across three training runs.',
      'For V1 I kept the U-Net architecture, removed the problematic augmentations and used Smooth L1. V2 paired a pretrained ResNet34 encoder with a U-Net decoder and combined high-chroma weighted L1 with VGG16 perceptual loss.',
      'I exported FP16 weights for the CPU demo. Reflective padding preserves the input aspect ratio.',
    ],
    evaluation: [
      { label: 'Structural similarity', baseline: '0.9220', value: '0.9274', context: 'Baseline and V2 on the same held-out split.' },
      { label: 'Chroma error', baseline: '9.12', value: '7.86', context: 'Mean absolute error on the two chroma channels fell by 13.9%.' },
      { label: 'Colorfulness', baseline: '11.39', value: '22.23', context: 'Pipeline cleanup alone reached 19.92. The original color images scored 41.23.' },
      { label: 'V2 weights', value: '46.9 MB', context: 'The FP16 export passed all 14 offline CPU tests.' },
    ],
    limitations: [
      'Luminance alone cannot determine the original color of a car, garment or sign. Predictions remain ambiguous under unusual lighting.',
      'The model sometimes spreads blue or green across reflections and dense foliage. The CPU demo limits inputs to 1,600 pixels.',
    ],
    stack: ['Python', 'PyTorch', 'OpenCV', 'scikit-image', 'Streamlit'],
    links: [repo('image-colorization')],
    figures: [
      image('coco-colorization', 'Colorization demo interface', 'Single-image and comparison modes.', 1902, 909),
      image('coco-loss', 'Loss curves across training', 'Training progress.', 1352, 472),
      image('coco-ablation', 'Aligned model outputs and original images', 'Qualitative comparison across model versions.', 1650, 2661),
    ],
  },
  {
    tier: 'flagship', order: 4, year: 2026, slug: 'agentic-campus', title: 'Agentic Campus',
    category: 'Agentic AI & NLP',
    reel: { hook: 'Screen thesis proposals.', label: 'Classifier accuracy' },
    summary: 'A thesis advisor checks proposed topics against 1,136 Indonesian computer science abstracts and revises titles that overlap with existing work.',
    leadResult: { label: 'Classifier accuracy', value: '87.50%', context: '±4.47% across five stratified folds on 200 labeled entries.' },
    graphic: { kind: 'flow', steps: ['Input guard', 'Topic audit', 'Proposals', 'Verification'] },
    problem: 'A thesis advisor can spend time generating suggestions for vague or unrelated drafts. Even a plausible title can duplicate a topic in the archive.',
    approach: [
      'A six-node LangGraph workflow screens drafts before generation. The input guard rejects requests with fewer than five meaningful tokens or insufficient domain similarity.',
      'I trained a calibrated four-class classifier on 200 labeled examples. The audit retrieves five distinct matches from the full index and uses ten K-Means clusters to estimate topic saturation.',
      'The advisor generates three proposals. A verification step compares each with the corpus and requests up to two revisions when similarity reaches 0.8905.',
    ],
    evaluation: [
      { label: 'Out-of-fold macro F1', value: '0.8579', context: 'Only labeled entries trained the classifier. The other 936 entries contributed to the retrieval index.' },
      { label: 'End-to-end time', baseline: '90.88 s', value: '5.38–10.07 s', context: 'Measured after switching to Gemini Flash Lite and caching query embeddings locally.' },
      { label: 'Off-topic input', value: '0 LLM calls', context: 'The guard returned in 111.42 ms. All 13 offline tests passed.' },
    ],
    limitations: [
      'The corpus lacks publication year, campus and advisor metadata. It supports topic comparisons but cannot establish trends over time.',
      'The audit found 290 duplicate rows covering 145 titles, plus 35 variants in capitalization and hyphenation. I normalized titles during retrieval and recalibrated the thresholds without changing embedding indices.',
    ],
    stack: ['Python', 'LangGraph', 'Google GenAI', 'scikit-learn', 'Streamlit'],
    links: [repo('uas-agentic-campus'), { label: 'Video demo (09:15)', url: 'https://drive.google.com/file/d/1yFvLb1sdxu_QsGspz9iSRPMeC3Tu1kXy/view?usp=sharing' }],
    figures: [
      image('agentic-campus', 'Thesis draft input guard', 'Screening a draft.'),
      image('agentic-campus-similarity', 'Five distinct matches and topic clusters', 'Similarity and saturation review.'),
      image('agentic-campus-proposals', 'Verified proposal output', 'Proposals after verification.'),
    ],
  },
  {
    tier: 'flagship', order: 5, year: 2026, slug: 'n8n-guardrails', title: 'n8n Production Guardrails',
    category: 'Workflow automation',
    reel: { hook: 'Skip duplicates.', value: '100%', label: 'CSV alignment' },
    summary: 'A Gmail-to-Sheets automation kit checks message IDs before writing rows and sends failed runs to a shared error log.',
    leadResult: { label: 'Live workflow test', value: 'Duplicates skipped', context: 'A live n8n run verified duplicate routing and writes to the Error_Logs sheet.' },
    graphic: { kind: 'flow', steps: ['Gmail', 'ID lookup', 'Skip or write'] },
    problem: 'Repeated imports can duplicate leads in a spreadsheet. Without a central error log, failed writes can go unnoticed.',
    approach: [
      'I shipped two workflows. The Free Starter catches errors from linked workflows, normalizes missing fields and logs failures to Google Sheets. Telegram and Slack receive alerts in parallel.',
      'The Pro Ops Kit processes one Gmail message at a time. It looks up the message ID before writing, skips duplicates and spaces requests one second apart. Failed requests get up to four attempts with five seconds between retries.',
    ],
    evaluation: [
      { label: 'CSV header alignment', value: '100%', context: 'Checked against the sheet schema with live Gmail and Google Sheets OAuth2 connections on n8n 2.49.9 in Docker.' },
      { label: 'Credentials exposed', value: '0', context: 'Checked both release archives for version 1.0.0.' },
    ],
    limitations: [
      'Buyers supply their own n8n instance and credentials for Google and messaging services.',
      'The native Error Trigger runs on automatic executions. Manual verification needs a mock payload or a scheduled failure.',
    ],
    stack: ['n8n', 'JavaScript', 'Gmail API', 'Google Sheets API', 'Telegram', 'Slack'],
    links: [repo('n8n-production-guardrails', 'Free Starter'), { label: 'Gumroad', url: gumroad + '/l/n8n-production-guardrails' }],
    figures: [
      image('n8n-guardrails', 'Production Guardrails kit cover', 'Version 1.0.0.', 1280, 720),
      image('n8n-idempotency', 'Duplicate detection workflow', 'Idempotent writes.', 1280, 720),
    ],
  },
];

export const archive: ArchiveProject[] = [
  {
    tier: 'archive', order: 1, year: 2026, slug: 'diabetes-xai', title: 'Diabetes Early Risk Prediction',
    category: 'Explainable ML', summary: 'A random forest with SHAP explanations achieved 0.9735 ROC AUC on 19,211 test rows.',
    stack: ['Python', 'FastAPI', 'scikit-learn', 'SHAP', 'Alpine.js'], links: [repo('Diabetes-Early-Risk-Prediction')],
    figures: [image('diabetes-xai', 'Risk assessment landing page', 'Assessment entry point.', 1280, 720),
      image('diabetes-xai-result', 'Prediction with contributing features', 'SHAP explanation.', 1280, 720)],
  },
  {
    tier: 'archive', order: 2, year: 2026, slug: 'rumahwangiara', title: 'RUMAHWANGIARA',
    category: 'Client PWA', role: 'Project Lead / Developer',
    summary: 'I led development of a perfume storefront for PT Royale Essence Indonesia. The requirements cover payment verification, four staff roles and audit trails.',
    stack: ['Laravel 12', 'PHP', 'Midtrans', 'Google Sheets API', 'Alpine.js'], links: [], figures: [],
  },
  {
    tier: 'archive', order: 3, year: 2026, slug: 'azlan-v2', title: 'Katalog AZLAN v2',
    category: 'Retail web', summary: 'A mobile catalog turns retail and wholesale carts into formatted WhatsApp orders without requiring an account.',
    stack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Motion'], links: [], figures: [],
  },
  {
    tier: 'archive', order: 4, year: 2026, slug: 'docintegrity', title: 'DocIntegrity',
    category: 'Distributed systems', summary: 'A document verifier checks SHA-256 hashes against a Solidity contract while keeping the files off-chain.',
    stack: ['SvelteKit', 'TypeScript', 'Solidity', 'Hardhat', 'ethers.js'], links: [repo('document-integrity-blockchain')], figures: [],
  },
  {
    tier: 'archive', order: 5, year: 2026, slug: 'tactile-motion-lab', title: 'Tactile Motion Lab',
    category: 'Creative coding', summary: 'A vertical motion graphics studio with separate Skatepunk Zine and Botanical Swiss Editorial themes. Each sequence starts with a still-frame review.',
    stack: ['Remotion 4', 'React 19', 'TypeScript', 'Tailwind CSS', 'Rough.js'], links: [],
    figures: [{ kind: 'video', src: '/media/tactile-motion-lab.mp4', poster: '/media/tactile-motion-lab-poster.webp',
      width: 720, height: 1280, alt: 'Vertical motion graphics reel', caption: 'Tactile Motion Lab' }],
  },
];

export const projects = [...flagships, ...archive];
export const casePath = (project: Flagship) => '/work/' + project.slug;
