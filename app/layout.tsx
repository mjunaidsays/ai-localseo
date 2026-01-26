import { Metadata } from 'next';
import { Toaster } from '@/components/Toasts/toaster';
import { PropsWithChildren, Suspense } from 'react';
import { getURL } from '@/utils/helpers';
import 'styles/main.css';
import { cn } from '@/utils/cn';
import { Inter as FontSans } from 'next/font/google';
import { ThemeProvider } from '@/components/theme-provider';
import dynamic from 'next/dynamic';
import { Analytics } from '@vercel/analytics/react';
import MixpanelProvider from '@/components/MixpanelProvider';

const fontSans = FontSans({
  subsets: ['latin'],
  variable: '--font-sans'
});

const meta = {
  title: 'SaaS starter',
  description: 'AI SaaS starter kit',
  cardImage: '/og.png',
  robots: 'follow, index',
  favicon: '/favicon.ico',
  url: getURL()
};

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: meta.title,
    description: meta.description,
    referrer: 'origin-when-cross-origin',
    keywords: ['saas', 'ai'],
    authors: [{ name: 'Author Name', url: 'author_url' }],
    creator: 'Creator',
    publisher: 'Publisher',
    robots: meta.robots,
    icons: { icon: meta.favicon },
    metadataBase: new URL(meta.url),
    openGraph: {
      url: meta.url,
      title: meta.title,
      description: meta.description,
      images: [meta.cardImage],
      type: 'website',
      siteName: meta.title
    },
    twitter: {
      card: 'summary_large_image',
      site: '@',
      creator: '@',
      title: meta.title,
      description: meta.description,
      images: [meta.cardImage]
    }
  };
}

export default async function RootLayout({ children }: PropsWithChildren) {
  const CrispWithNoSSR = dynamic(() => import('../components/crisp'));
  const MatrixRain = dynamic(() => import('../components/MatrixRain'), { ssr: false });
  return (
    <html lang="en" className="scroll-smooth scroll-p-16">
      <body
        className={cn(
          'min-h-screen bg-background font-sans antialiased loading',
          fontSans.variable
        )}
      >
        <CrispWithNoSSR />
        <MatrixRain />
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <Suspense fallback={null}>
            <MixpanelProvider>
              <main
                id="skip"
                className="min-h-[calc(100dvh-4rem)] md:min-h[calc(100dvh-5rem)]"
              >
                {children}
              </main>
              <Suspense>
                <Toaster />
              </Suspense>
            </MixpanelProvider>
          </Suspense>
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
