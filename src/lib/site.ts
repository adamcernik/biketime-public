import type { Metadata } from 'next';

/** Canonical origin — the bare domain redirects to www, so everything points here. */
export const SITE_URL = 'https://www.biketime.cz';
export const SITE_NAME = 'Biketime.cz';

const OG_IMAGE = { url: '/opengraph-image.png', width: 1200, height: 630, alt: 'Biketime – kola Bulls v ČR' };

/**
 * Metadata for a regular page: unique title + description, self canonical and
 * matching Open Graph tags. `title` is the short page name (as in the menu);
 * the site suffix is appended here.
 */
export function pageMetadata({ title, description, path }: { title: string; description: string; path: string }): Metadata {
  const fullTitle = `${title} | ${SITE_NAME}`;
  return {
    title: fullTitle,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: fullTitle,
      description,
      url: path,
      siteName: 'Biketime',
      images: [OG_IMAGE],
      locale: 'cs_CZ',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [OG_IMAGE.url],
    },
  };
}

/** schema.org BreadcrumbList: Home → … → current page. */
export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: 'Biketime', path: '/' }, ...items].map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: `${SITE_URL}${item.path === '/' ? '' : item.path}`,
    })),
  };
}

/** schema.org Organization + WebSite for the home page. */
export const siteJsonLd = [
  {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: 'Biketime',
    legalName: 'BIKETIME s.r.o.',
    url: SITE_URL,
    logo: `${SITE_URL}/opengraph-image.png`,
    email: 'info@biketime.cz',
    telephone: '+420604263221',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Nekvasilova 31',
      postalCode: '186 00',
      addressLocality: 'Praha 8',
      addressCountry: 'CZ',
    },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: 'Biketime',
    alternateName: SITE_NAME,
    url: SITE_URL,
    inLanguage: 'cs',
    publisher: { '@id': `${SITE_URL}/#organization` },
  },
];
