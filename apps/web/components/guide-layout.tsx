import type { ReactNode } from 'react';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { JsonLd } from '@/components/json-ld';
import { RelatedGuides } from '@/components/related-guides';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { Badge } from '@/components/ui/badge';
import type { GuideSlug } from '@/lib/guides';
import {
  getArticleJsonLd,
  getBreadcrumbJsonLd,
  getFaqJsonLd,
  type Faq,
} from '@/lib/seo';
import { SITE_NAME, SITE_URL } from '@/lib/site';

interface GuideLayoutProps {
  slug: GuideSlug;
  breadcrumb: string;
  article: { headline: string; description: string };
  badge: string;
  heading: string;
  intro?: string;
  faqs?: Faq[];
  children: ReactNode;
}

export function GuideLayout({
  slug,
  breadcrumb,
  article,
  badge,
  heading,
  intro,
  faqs,
  children,
}: GuideLayoutProps) {
  const url = `${SITE_URL}/guides/${slug}`;

  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd data={getArticleJsonLd({ ...article, url })} />
      <JsonLd
        data={getBreadcrumbJsonLd([
          { name: SITE_NAME, url: SITE_URL },
          { name: 'Guides', url: `${SITE_URL}/guides` },
          { name: breadcrumb, url },
        ])}
      />
      {faqs && <JsonLd data={getFaqJsonLd(faqs)} />}

      <SiteHeader backHref="/" backLabel="Home" />

      <main id="main-content" className="flex-1">
        <article className="mx-auto max-w-3xl px-6 py-10">
          <Breadcrumbs
            parents={[{ name: 'Guides', href: '/guides' }]}
            current={breadcrumb}
          />

          <header className="mb-8">
            <Badge className="mb-4">{badge}</Badge>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              {heading}
            </h1>
            {intro && (
              <p className="mt-4 text-lg text-muted-foreground">{intro}</p>
            )}
          </header>

          <div className="space-y-10">{children}</div>

          <RelatedGuides slug={slug} />
        </article>
      </main>

      <SiteFooter />
    </div>
  );
}
