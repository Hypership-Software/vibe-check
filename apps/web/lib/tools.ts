export const TOOLS = [
  { id: 'lovable', label: 'Lovable' },
  { id: 'cursor', label: 'Cursor' },
  { id: 'bolt', label: 'Bolt' },
  { id: 'v0', label: 'v0' },
  { id: 'chatgpt', label: 'ChatGPT' },
  { id: 'claude-code', label: 'Claude Code' },
] as const;

export type Tool = (typeof TOOLS)[number]['id'];
