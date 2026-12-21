export interface Credential {
  id: string;
  title: string;
  issuer: string;
  year: number;
  category: 'AI & Data' | 'Security & Systems' | 'Software Engineering';
  verificationUrl?: string;
}

export const credentials: Credential[] = [
  { id: 'gemini', title: 'LLM-Based Tools & Gemini API Integration for Data Scientists (Maju Bareng AI)',
    issuer: 'Hacktiv8 Indonesia (with AVPN, Google.org & ADB)', year: 2026, category: 'AI & Data' },
  { id: 'agents', title: 'Unleashing the Power of AI Agents',
    issuer: 'IBM SkillsBuild', year: 2026, category: 'AI & Data' },
  { id: 'granite', title: 'Classifying Data Using IBM Granite',
    issuer: 'IBM SkillsBuild', year: 2026, category: 'AI & Data' },
  { id: 'llms', title: 'Introduction to Large Language Models',
    issuer: 'IBM SkillsBuild', year: 2026, category: 'AI & Data' },
  { id: 'analytics', title: 'Data Analyst Camp Batch 4: Fundamentals of Data Analysis',
    issuer: 'Ousean Indonesia', year: 2025, category: 'AI & Data' },
  { id: 'linux', title: 'Linux Essentials',
    issuer: 'Cisco Networking Academy (NDG)', year: 2025, category: 'Security & Systems' },
  { id: 'endpoint', title: 'Endpoint Security',
    issuer: 'Cisco Networking Academy', year: 2025, category: 'Security & Systems' },
  { id: 'bob', title: 'Lab: Troubleshoot Your Code Using IBM Bob',
    issuer: 'IBM SkillsBuild', year: 2026, category: 'Software Engineering' },
];
