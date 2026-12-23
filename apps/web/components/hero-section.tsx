import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

const DOMAINS = [
  'Security',
  'Auth',
  'Error Handling',
  'Analytics',
  'Reliability',
  'Legal',
  'CI/CD',
  'Accessibility',
  '+ more',
];

const TERMINAL_LINE_STYLES = {
  blank: 'h-4',
  command: 'text-foreground',
  info: 'text-muted-foreground',
  header: 'font-semibold text-foreground',
  critical: 'text-destructive',
  high: 'text-amber-600 dark:text-amber-400',
  summary: 'text-muted-foreground',
  action: 'font-medium text-primary',
};

const TERMINAL_LINES: Array<{ type: keyof typeof TERMINAL_LINE_STYLES; text: string }> = [
  { type: 'command', text: '$ npx skills add Hypership-Software/vibe-check' },
  { type: 'info', text: 'Installed 8 skills to .claude/skills/vibe-check/' },
  { type: 'blank', text: '' },
  { type: 'command', text: '$ claude /check' },
  { type: 'info', text: 'Mapping codebase and running assessment...' },
  { type: 'blank', text: '' },
  { type: 'header', text: 'Security' },
  { type: 'critical', text: '  FAIL  No rate limiting on login attempts' },
  { type: 'critical', text: '  FAIL  Session tokens never expire' },
  { type: 'high', text: '  WARN  Password reset links are guessable' },
  { type: 'blank', text: '' },
  { type: 'header', text: 'Reliability' },
  { type: 'critical', text: '  FAIL  No error tracking in production' },
  { type: 'high', text: '  WARN  No health check endpoint' },
  { type: 'blank', text: '' },
  { type: 'summary', text: 'Score: 34/100 — Critical issues blocking deployment' },
  { type: 'action', text: 'Run /fix to review and apply 4 fixable items' },
];

export function HeroSection() {
  return (
    <section className="mx-auto max-w-4xl px-6 pt-20 pb-16">
      <div className="flex flex-col items-center text-center">
        <Badge variant="secondary" className="mb-6 rounded-full px-3 py-1">
          Free and open-source
        </Badge>

        <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
          Ship with confidence.
          <br />
          <span className="text-muted-foreground">
            Not just vibes.
          </span>
        </h1>

        <p className="mt-6 max-w-2xl text-lg text-muted-foreground">
          <strong>vibe-check</strong> scans your AI-built codebase for hidden
          production risks — security holes, broken auth, missing error
          handling — and hands you the exact prompts to fix them.
        </p>

        <p className="mt-3 max-w-2xl text-sm text-muted-foreground/80">
          196 of 198 vibe-coded apps had security vulnerabilities. Most founders found out after launch.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button size="lg" asChild>
            <a href="#install">
              Get Started
              <svg aria-hidden="true" className="ml-1.5 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 13.5L12 21m0 0l-7.5-7.5M12 21V3" />
              </svg>
            </a>
          </Button>
          <Button variant="outline" size="lg" asChild>
            <a href="#check-your-app">
              Try the web version
              <svg aria-hidden="true" className="ml-1.5 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 13.5L12 21m0 0l-7.5-7.5M12 21V3" />
              </svg>
            </a>
          </Button>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
          {DOMAINS.map((domain) => (
            <Badge key={domain} variant="outline" className="rounded-full">
              {domain}
            </Badge>
          ))}
        </div>

        <div className="mt-12 w-full max-w-2xl overflow-hidden rounded-lg border border-border bg-card text-left shadow-2xl dark:bg-[oklch(0.16_0.02_260)]" role="img" aria-label="Terminal showing vibe-check scan output with security and reliability findings">
          <div className="flex items-center gap-2 border-b border-border px-4 py-3">
            <div className="h-3 w-3 rounded-full bg-muted-foreground/30" />
            <div className="h-3 w-3 rounded-full bg-muted-foreground/30" />
            <div className="h-3 w-3 rounded-full bg-muted-foreground/30" />
            <span className="ml-2 text-xs text-muted-foreground">terminal</span>
          </div>
          <div className="overflow-x-auto p-4 font-mono text-xs leading-relaxed sm:text-sm">
            {TERMINAL_LINES.map((line, index) => (
              <div key={index} className={TERMINAL_LINE_STYLES[line.type]}>
                {line.text}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
