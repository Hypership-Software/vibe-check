interface Guide {
  slug: string;
  title: string;
  description: string;
  llms: { title: string; description: string };
}

export const GUIDES = [
  {
    slug: 'vibe-coding-security',
    title: 'Vibe Coding Security',
    description:
      'The biggest security risks in vibe coded apps and how to fix AI-generated code.',
    llms: {
      title: 'Vibe Coding Security Guide',
      description:
        'Security risks in AI-generated code and how to mitigate them',
    },
  },
  {
    slug: 'vibe-coding-governance',
    title: 'Vibe Coding Governance',
    description:
      'Guardrails for startups and small teams — rules files, CI gates, review boundaries, and a launch gate.',
    llms: {
      title: 'Vibe Coding Governance',
      description:
        'Guardrails for startups and small teams building with AI — rules files, CI gates, review boundaries, and a launch gate',
    },
  },
  {
    slug: 'vibe-coding-risks',
    title: 'Vibe Coding Risks',
    description:
      'The complete risk landscape of AI-generated code — tech debt, reliability, scalability, and compliance.',
    llms: {
      title: 'Vibe Coding Risks',
      description:
        'Common failure modes when building with AI code generators',
    },
  },
  {
    slug: 'vibe-coding-failures',
    title: 'Vibe Coding Failures of 2026',
    description:
      'Real AI-generated code failures — what broke and what a production readiness review would have caught.',
    llms: {
      title: 'Vibe Coding Failures',
      description:
        'Real-world case studies of vibe coding gone wrong',
    },
  },
  {
    slug: 'what-is-vibe-testing',
    title: 'What Is Vibe Testing?',
    description:
      'How to systematically verify AI-generated code for hidden bugs, security gaps, and production risks.',
    llms: {
      title: 'What Is Vibe Testing',
      description:
        'Testing strategies for AI-generated codebases',
    },
  },
  {
    slug: 'ai-code-review-tools',
    title: 'AI Code Review Tools',
    description:
      'Compare the best tools for reviewing AI-generated code — static analysis, security scanners, and audits.',
    llms: {
      title: 'AI Code Review Tools',
      description:
        'Comparison of AI code review tools in 2026',
    },
  },
  {
    slug: 'cursor-production-ready',
    title: 'Is Your Cursor App Production Ready?',
    description:
      'Everything to check before shipping a Cursor-built app to production.',
    llms: {
      title: 'Is Cursor Production Ready?',
      description:
        'Assessment of Cursor for production use',
    },
  },
  {
    slug: 'lovable-production-ready',
    title: 'Is My Lovable App Production Ready?',
    description:
      'The production readiness checklist covering auth, rate limiting, and everything Lovable skips.',
    llms: {
      title: 'Is Lovable Production Ready?',
      description:
        'Assessment of Lovable for production use',
    },
  },
  {
    slug: 'bolt-production-ready',
    title: 'Is My Bolt App Production Ready?',
    description:
      'The production checklist for security, deployment, and the gaps Bolt leaves in AI-generated code.',
    llms: {
      title: 'Is Bolt Production Ready?',
      description:
        'Assessment of Bolt for production use',
    },
  },
  {
    slug: 'v0-production-ready',
    title: 'Is My v0 App Production Ready?',
    description:
      'The production checklist for auth, API routes, database security, and error boundaries in v0 apps.',
    llms: {
      title: 'Is v0 Production Ready?',
      description:
        'Assessment of v0 for production use',
    },
  },
] as const satisfies readonly Guide[];

export type GuideSlug = (typeof GUIDES)[number]['slug'];

export const RELATED_GUIDES: Record<GuideSlug, GuideSlug[]> = {
  'vibe-coding-security': [
    'vibe-coding-governance',
    'vibe-coding-risks',
    'vibe-coding-failures',
  ],
  'vibe-coding-governance': [
    'vibe-coding-security',
    'vibe-coding-risks',
    'what-is-vibe-testing',
  ],
  'vibe-coding-risks': [
    'vibe-coding-security',
    'vibe-coding-governance',
    'vibe-coding-failures',
  ],
  'vibe-coding-failures': [
    'vibe-coding-risks',
    'vibe-coding-security',
    'ai-code-review-tools',
  ],
  'what-is-vibe-testing': [
    'ai-code-review-tools',
    'vibe-coding-risks',
    'vibe-coding-security',
  ],
  'ai-code-review-tools': [
    'vibe-coding-security',
    'what-is-vibe-testing',
    'vibe-coding-risks',
  ],
  'cursor-production-ready': [
    'bolt-production-ready',
    'lovable-production-ready',
    'v0-production-ready',
  ],
  'lovable-production-ready': [
    'cursor-production-ready',
    'bolt-production-ready',
    'v0-production-ready',
  ],
  'bolt-production-ready': [
    'cursor-production-ready',
    'lovable-production-ready',
    'v0-production-ready',
  ],
  'v0-production-ready': [
    'cursor-production-ready',
    'bolt-production-ready',
    'lovable-production-ready',
  ],
};
