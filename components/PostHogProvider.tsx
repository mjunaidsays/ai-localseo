'use client';

import { useEffect, Suspense } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import posthog from 'posthog-js';
import { PRODUCT_NAME } from '@/lib/posthog';
import { trackPageView } from '@/lib/posthog';

export function PostHogProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    // Initialize PostHog
    const posthogKey = process.env.NEXT_PUBLIC_POSTHOG_KEY;
    const posthogHost = process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://us.posthog.com';

    // Validate API key format
    if (!posthogKey) {
      if (process.env.NODE_ENV === 'development') {
        console.warn('PostHog Debug: ⚠️ NEXT_PUBLIC_POSTHOG_KEY is not set');
      }
      return;
    }

    if (!posthogKey.startsWith('phc_')) {
      console.error(
        'PostHog Debug: ❌ Invalid API key format. Project API Key must start with "phc_"'
      );
      return;
    }

    // Initialize PostHog if not already initialized
    if (typeof window !== 'undefined') {
      // Check if PostHog is already loaded
      const isLoaded = posthog.__loaded || (posthog as any).has_opted_out_capturing === false;
      
      if (!isLoaded) {
        posthog.init(posthogKey, {
          api_host: posthogHost,
          person_profiles: 'always',
          capture_pageview: false, // Manual handling for Next.js App Router
          capture_pageleave: true,
          autocapture: true,
          disable_session_recording: false,
          debug: process.env.NODE_ENV === 'development',
          loaded: (posthogInstance) => {
            // Register product_name as super property (added to all events)
            posthogInstance.register({
              product_name: PRODUCT_NAME,
            });

            if (process.env.NODE_ENV === 'development') {
              console.log('PostHog Debug: ✅ Initialized successfully!');
              console.log(`PostHog Debug: Product name "${PRODUCT_NAME}" registered as super property`);
              console.log(`PostHog Debug: API Host: ${posthogHost}`);
              console.log(`PostHog Debug: API Key: ${posthogKey.substring(0, 10)}...`);
              console.log(`PostHog Debug: Check Network tab for requests to: ${posthogHost}/batch/`);
              
              // Test event to verify connectivity
              posthogInstance.capture('posthog_test_event', {
                product_name: PRODUCT_NAME,
                test: true,
                timestamp: new Date().toISOString(),
              });
              console.log('PostHog Debug: Test event sent - check Network tab for POST to /batch/');
              console.log('PostHog Debug: Events will be sent automatically (batch_size: 1 in dev)');
            }
          },
          // Flush events immediately in development
          batch_size: process.env.NODE_ENV === 'development' ? 1 : 10,
          _capture_metrics: true,
        });
      } else if (process.env.NODE_ENV === 'development') {
        console.log('PostHog Debug: Already initialized, skipping init');
      }
    }
  }, []);

  // Track page views on route changes
  useEffect(() => {
    if (pathname) {
      // Build full path with search params
      const fullPath = searchParams?.toString()
        ? `${pathname}?${searchParams.toString()}`
        : pathname;

      // Track page view
      trackPageView(fullPath);
    }
  }, [pathname, searchParams]);

  return <>{children}</>;
}

export default function PostHogProviderWithSuspense({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={null}>
      <PostHogProvider>{children}</PostHogProvider>
    </Suspense>
  );
}
