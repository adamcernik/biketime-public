import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/site';

export const metadata: Metadata = pageMetadata({
  title: 'Příslušenství',
  description: 'Příslušenství ke kolům a elektrokolům: osvětlení, blatníky, zámky, košíky, láhve a další doplňky od oficiálního distributora BULLS.',
  path: '/prislusenstvi',
});

export default function AccessoriesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
