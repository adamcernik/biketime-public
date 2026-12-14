import type { Metadata } from 'next';

// Dealer-only / per-visitor page: nothing here for search engines, and without
// its own metadata it would look like a duplicate of the home page.
export const metadata: Metadata = {
  title: 'Košík | Biketime.cz',
  robots: { index: false, follow: true },
  alternates: { canonical: '/kosik' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
