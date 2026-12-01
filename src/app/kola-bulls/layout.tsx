import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/site';

export const metadata: Metadata = pageMetadata({
  title: 'Kola Bulls – modelové řady',
  description: 'Přehled modelových řad kol a elektrokol BULLS: Sonic, Vuca a další. Zjistěte, čím se jednotlivé řady liší a pro koho jsou určené.',
  path: '/kola-bulls',
});

export default function BullsModelsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
