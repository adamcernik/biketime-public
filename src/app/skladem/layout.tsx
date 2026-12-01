import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/site';

export const metadata: Metadata = pageMetadata({
  title: 'Kola skladem',
  description: 'Kola a elektrokola BULLS, která máme skladem v ČR a jsou ihned k odběru.',
  path: '/skladem',
});

export default function StockLayout({ children }: { children: React.ReactNode }) {
  return children;
}
