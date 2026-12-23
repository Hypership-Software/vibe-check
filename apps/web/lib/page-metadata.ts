import type { Metadata } from 'next';
import { OG_IMAGE_PATH, SITE_URL } from '@/lib/site';

interface PageMetadataOptions {
  title: string;
  description: string;
  path: string;
  imageAlt: string;
  type?: 'article' | 'website';
  socialTitle?: string;
  socialDescription?: string;
}

export function buildPageMetadata({
  title,
  description,
  path,
  imageAlt,
  type = 'article',
  socialTitle = title,
  socialDescription = description,
}: PageMetadataOptions): Metadata {
  const url = `${SITE_URL}${path}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: socialTitle,
      description: socialDescription,
      url,
      images: [{ url: OG_IMAGE_PATH, width: 1200, height: 630, alt: imageAlt }],
      type,
    },
    twitter: {
      card: 'summary_large_image',
      title: socialTitle,
      description: socialDescription,
      images: [OG_IMAGE_PATH],
    },
  };
}
