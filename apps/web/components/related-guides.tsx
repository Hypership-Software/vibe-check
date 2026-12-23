import Link from 'next/link';
import { GUIDES, RELATED_GUIDES, type GuideSlug } from '@/lib/guides';

interface RelatedGuidesProps {
  slug: GuideSlug;
}

export function RelatedGuides({ slug }: RelatedGuidesProps) {
  const relatedGuides = RELATED_GUIDES[slug].flatMap((relatedSlug) =>
    GUIDES.filter((guide) => guide.slug === relatedSlug)
  );

  return (
    <section className="mt-16">
      <h2 className="font-mono text-sm uppercase tracking-wide text-secondary-foreground mb-6">
        Related Guides
      </h2>
      <div className="grid gap-4 sm:grid-cols-3">
        {relatedGuides.map((guide) => (
          <Link key={guide.slug} href={`/guides/${guide.slug}`}>
            <div className="border-2 border-border p-4 hover:border-primary transition-colors h-full">
              <h3 className="font-mono text-sm font-semibold text-foreground mb-2">
                {guide.title}
              </h3>
              <p className="text-sm text-secondary-foreground">{guide.description}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
