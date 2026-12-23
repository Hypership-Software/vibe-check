import Link from 'next/link';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { JsonLd } from '@/components/json-ld';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { GUIDES } from '@/lib/guides';
import { buildPageMetadata } from '@/lib/page-metadata';
import { getBreadcrumbJsonLd, getCollectionPageJsonLd } from '@/lib/seo';
import { SITE_NAME, SITE_URL } from '@/lib/site';

const PAGE_URL = `${SITE_URL}/guides`;
const DESCRIPTION =
  'Free guides to shipping AI-built apps safely: vibe coding security, governance, risks and testing, plus production checklists for Cursor, Lovable, Bolt, and v0.';

export const metadata = buildPageMetadata({
  title: 'Vibe Coding Guides: Security, Risks & Production Readiness',
  description: DESCRIPTION,
  path: '/guides',
  imageAlt: 'Vibe Check — Guides to shipping AI-built apps safely',
  type: 'website',
});

export default function GuidesPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd
        data={getBreadcrumbJsonLd([
          { name: SITE_NAME, url: SITE_URL },
          { name: 'Guides', url: PAGE_URL },
        ])}
      />
      <JsonLd
        data={getCollectionPageJsonLd(
          'Vibe Coding Guides',
          DESCRIPTION,
          PAGE_URL,
          GUIDES.map((guide) => ({
            name: guide.title,
            url: `${PAGE_URL}/${guide.slug}`,
          }))
        )}
      />

      <SiteHeader backHref="/" backLabel="Home" />

      <main id="main-content" className="flex-1">
        <section className="mx-auto max-w-4xl px-6 py-10">
          <Breadcrumbs current="Guides" />

          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Vibe Coding Guides
          </h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            How to ship AI-built apps safely: the risks to know about, how to
            review and test AI-generated code, and what to check before
            launching with Cursor, Lovable, Bolt, or v0.
          </p>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {GUIDES.map((guide) => (
              <Link
                key={guide.slug}
                href={`/guides/${guide.slug}`}
                className="rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2"
              >
                <Card className="h-full transition-colors hover:bg-muted/50">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">{guide.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      {guide.description}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
