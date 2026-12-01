import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/site';

export const metadata: Metadata = pageMetadata({
  title: 'Prodejny',
  description: 'Mapa a seznam prodejen, kde si kola a elektrokola BULLS můžete prohlédnout, vyzkoušet a koupit. Najděte nejbližšího partnera Biketime v ČR a na Slovensku.',
  path: '/prodejny',
});

export default function ShopsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
