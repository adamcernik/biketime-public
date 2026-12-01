import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/site';

export const metadata: Metadata = pageMetadata({
  title: 'Katalog kol a elektrokol BULLS',
  description: 'Kompletní katalog kol a elektrokol BULLS: horská kola, celopéra, trekingová, gravel i městská kola. Filtrujte podle kategorie, pohonu, baterie a velikosti kol.',
  path: '/catalog',
});

export default function CatalogLayout({ children }: { children: React.ReactNode }) {
  return children;
}
