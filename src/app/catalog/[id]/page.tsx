import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { adminDb } from '@/lib/firebase-admin';
import { findReplacementsForMissing } from '@/lib/catalog-fallback';
import { isCatalogHidden, isProductPubliclyVisible } from '@/lib/preorderVisibility';
import ProductDetailClient from './ProductDetailClient';
import ProductUnavailable from '@/components/ProductUnavailable';
import JsonLd from '@/components/JsonLd';
import { breadcrumbJsonLd, pageMetadata } from '@/lib/site';

// Existence is checked per request (catalog changes); the real detail content,
// including auth-gated dealer prices, still loads client-side in ProductDetailClient.
export const dynamic = 'force-dynamic';

async function getBasic(id: string): Promise<{ brand: string; model: string; year: unknown } | null> {
    const snap = await adminDb.collection('products_v2').doc(id).get();
    if (!snap.exists) return null;
    const d = snap.data() as Record<string, unknown>;
    if (!(await isProductPubliclyVisible(id, d))) return null;
    return { brand: String(d.brand ?? ''), model: String(d.model ?? ''), year: d.year };
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
    const { id } = await params;
    const basic = await getBasic(id);
    if (!basic) {
        // Soft-404 fallback must not be indexed; links should still be followed.
        return {
            title: 'Kolo už není v nabídce | Biketime',
            robots: { index: false, follow: true },
            alternates: { canonical: `/catalog/${id}` },
        };
    }
    const title = [basic.brand, basic.model, basic.year].filter(Boolean).join(' ');
    return pageMetadata({
        title,
        description: `${title} – specifikace, velikosti a dostupnost u oficiálního distributora kol BULLS pro ČR a SR.`,
        path: `/catalog/${id}`,
    });
}

export default async function CatalogDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const snap = await adminDb.collection('products_v2').doc(id).get();

    if (snap.exists) {
        const data = snap.data();
        if (await isProductPubliclyVisible(id, data)) {
            const name = [data?.brand, data?.model, data?.year].filter(Boolean).join(' ');
            return (
                <>
                    <JsonLd data={breadcrumbJsonLd([
                        { name: 'Katalog kol', path: '/catalog' },
                        { name: name || id, path: `/catalog/${id}` },
                    ])} />
                    <ProductDetailClient id={id} />
                </>
            );
        }
        // Hidden from the catalog in admin — treat a shared link like a bike that
        // left the catalog (soft 404 with replacements), not a hard 404.
        if (isCatalogHidden(data)) {
            const info = await findReplacementsForMissing(id);
            return <ProductUnavailable {...info} />;
        }
        // Preorder-only bikes (no prices yet) are hidden from the public web
        // until the preorder section opens and includes them.
        notFound();
    }

    // Gone from the catalog — keep the shared link useful instead of a hard 404.
    const info = await findReplacementsForMissing(id);
    return <ProductUnavailable {...info} />;
}
