import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/monkeylink', '/katalog2', '/login', '/registrace', '/zona', '/nabidka', '/predobjednavky'],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
