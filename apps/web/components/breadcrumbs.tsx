import { Fragment } from 'react';
import Link from 'next/link';

interface BreadcrumbsProps {
  current: string;
  parents?: Array<{ name: string; href: string }>;
}

export function Breadcrumbs({ current, parents = [] }: BreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6">
      <ol className="flex items-center gap-1.5 text-sm text-muted-foreground">
        {[{ name: 'Vibe Check', href: '/' }, ...parents].map((parent) => (
          <Fragment key={parent.href}>
            <li>
              <Link href={parent.href} className="transition-colors hover:text-foreground">
                {parent.name}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
          </Fragment>
        ))}
        <li className="font-medium text-foreground" aria-current="page">
          {current}
        </li>
      </ol>
    </nav>
  );
}
