import './globals.css';
import type { Metadata } from 'next';
import { productName } from '@/lib/product';

const product = productName();
export const metadata: Metadata = {
  title: { default: product, template: '%s · ' + product },
  description: 'Espace de travail pour les ressources humaines',
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="fr-FR"><body>{children}</body></html>;
}
