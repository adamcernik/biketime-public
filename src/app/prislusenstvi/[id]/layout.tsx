import type { Metadata } from 'next';
import { adminDb } from '@/lib/firebase-admin';
import { hasValidAccessoryPrice } from '@/lib/accessoryPrice';
import { pageMetadata } from '@/lib/site';

// The detail page itself is a client component; this layout only gives each
// accessory its own title and canonical (otherwise it inherits the list's).
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const path = `/prislusenstvi/${id}`;
  try {
    const snap = await adminDb.collection('accessories').doc(id).get();
    const d = snap.data() as Record<string, unknown> | undefined;
    // Same visibility rule as /api/accessories/[id].
    if (d && hasValidAccessoryPrice(d)) {
      const name = String(d.produktCs || d.produkt || d.modell || '').trim();
      const brand = String(d.marke || '').trim();
      const title = [brand && !name.toLowerCase().includes(brand.toLowerCase()) ? brand : '', name].filter(Boolean).join(' ');
      if (title) {
        return pageMetadata({
          title,
          description: `${title} – příslušenství ke kolům a elektrokolům od oficiálního distributora BULLS.`,
          path,
        });
      }
    }
  } catch (e) {
    console.error('accessory metadata failed', e);
    return { alternates: { canonical: path } };
  }
  return { title: 'Příslušenství není v nabídce | Biketime.cz', robots: { index: false, follow: true }, alternates: { canonical: path } };
}

export default function AccessoryDetailLayout({ children }: { children: React.ReactNode }) {
  return children;
}
