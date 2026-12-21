export interface Credential {
  id: string;
  title: string;
  issuer: string;
  year: number;
  category: 'AI & Data' | 'Security' | 'Systems';
  file: string;
  verificationUrl?: string;
}

export const credentials: Credential[] = [
  { id: 'gemini', file: 'cert-hacktiv8-llm.webp', title: 'LLM-Based Tools & Gemini API Integration for Data Scientists (Maju Bareng AI)',
    issuer: 'Hacktiv8 Indonesia (with AVPN, Google.org & ADB)', year: 2026, category: 'AI & Data' },
  { id: 'agents', file: 'cert-ibm-agents.webp', title: 'Unleashing the Power of AI Agents',
    issuer: 'IBM SkillsBuild', year: 2026, category: 'AI & Data' },
  { id: 'granite', file: 'cert-ibm-granite.webp', title: 'Classifying Data Using IBM Granite',
    issuer: 'IBM SkillsBuild', year: 2026, category: 'AI & Data' },
  { id: 'llms', file: 'cert-ibm-llms.webp', title: 'Introduction to Large Language Models',
    issuer: 'IBM SkillsBuild', year: 2026, category: 'AI & Data' },
  { id: 'analytics', file: 'cert-ousean-analytics.webp', title: 'Data Analyst Camp Batch 4: Fundamentals of Data Analysis',
    issuer: 'Ousean Indonesia', year: 2025, category: 'AI & Data' },
  { id: 'linux', file: 'cert-cisco-linux.webp', title: 'Linux Essentials',
    issuer: 'Cisco Networking Academy (NDG)', year: 2025, category: 'Systems' },
  { id: 'endpoint', file: 'cert-cisco-endpoint.webp', title: 'Endpoint Security',
    issuer: 'Cisco Networking Academy', year: 2025, category: 'Security' },
  { id: 'bob', file: 'cert-ibm-bob.webp', title: 'Lab: Troubleshoot Your Code Using IBM Bob',
    issuer: 'IBM SkillsBuild', year: 2026, category: 'Systems' },
];
