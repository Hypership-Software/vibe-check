import { GUIDES } from '@/lib/guides';
import { SITE_URL } from '@/lib/site';

const guideLinks = GUIDES.map(
  ({ slug, llms }) => `- [${llms.title}](${SITE_URL}/guides/${slug}): ${llms.description}`
).join('\n');

export async function GET() {
  const content = `# Vibe Check

> AI code review for vibe coders. Catches what AI-generated code misses — security holes, performance traps, and production blind spots.

Built by [Hypership](https://hypership.tech), a Belfast-based AI-native software consultancy.

## What It Does
Vibe Check is a code review tool designed specifically for the vibe coding workflow — where developers use AI tools like Cursor, Bolt, Lovable, and v0 to generate code rapidly. It catches the gaps that AI code generators leave behind.

## Guides
${guideLinks}

## Features
- [Features Overview](${SITE_URL}/features): All Vibe Check features

## Resources
- [Learn](${SITE_URL}/learn): Educational content on vibe coding best practices
- [Download](${SITE_URL}/download): Get Vibe Check

## Contact
- Website: ${SITE_URL}
- Parent company: https://hypership.tech
- Email: human@hypership.tech
`;

  return new Response(content, {
    headers: { 'Content-Type': 'text/plain' },
  });
}
