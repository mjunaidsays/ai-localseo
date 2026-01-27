'use client';

import posthog from 'posthog-js';

// Product identifier constant
export const PRODUCT_NAME = 'LocalSEO';

/**
 * Get PostHog instance (client-side only)
 * Returns null if PostHog is not initialized or on server-side
 */
export function getPostHog() {
  if (typeof window === 'undefined') {
    return null;
  }
  return posthog;
}

/**
 * Identify a user in PostHog
 * @param userId - User ID (e.g., Supabase user ID)
 * @param properties - Additional user properties (email, name, etc.)
 */
export function identifyUser(
  userId: string,
  properties?: {
    email?: string;
    name?: string;
    [key: string]: any;
  }
) {
  if (typeof window === 'undefined') {
    return;
  }

  const ph = getPostHog();
  if (!ph) {
    return;
  }

  // Include product_name in identify properties
  ph.identify(userId, {
    ...properties,
    product_name: PRODUCT_NAME,
  });
}

/**
 * Track a custom event in PostHog
 * @param eventName - Name of the event
 * @param properties - Event properties (product_name is automatically included)
 */
export function trackEvent(
  eventName: string,
  properties?: {
    [key: string]: any;
  }
) {
  if (typeof window === 'undefined') {
    return;
  }

  const ph = getPostHog();
  if (!ph) {
    if (process.env.NODE_ENV === 'development') {
      console.warn(`PostHog Debug: ⚠️ Cannot track event "${eventName}" - PostHog not initialized`);
    }
    return;
  }

  // Ensure product_name is included in all events
  ph.capture(eventName, {
    ...properties,
    product_name: PRODUCT_NAME,
  });

  if (process.env.NODE_ENV === 'development') {
    console.log(`PostHog Debug: 📊 Event tracked: ${eventName}`, {
      ...properties,
      product_name: PRODUCT_NAME,
    });
  }
}

/**
 * Track a page view in PostHog
 * @param path - Optional path to track (defaults to current path)
 */
export function trackPageView(path?: string) {
  if (typeof window === 'undefined') {
    return;
  }

  const ph = getPostHog();
  if (!ph) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('PostHog Debug: ⚠️ Cannot track pageview - PostHog not initialized');
    }
    return;
  }

  // Check if PostHog is actually loaded
  if (!ph.__loaded && (ph as any).has_opted_out_capturing !== false) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('PostHog Debug: ⚠️ PostHog not fully loaded yet, waiting...');
    }
    // Retry after a short delay
    setTimeout(() => trackPageView(path), 500);
    return;
  }

  if (path) {
    ph.capture('$pageview', {
      $current_url: window.location.origin + path,
      product_name: PRODUCT_NAME,
    });
  } else {
    ph.capture('$pageview', {
      product_name: PRODUCT_NAME,
    });
  }

  if (process.env.NODE_ENV === 'development') {
    console.log(`PostHog Debug: 📄 Pageview tracked: ${path || window.location.pathname}`);
  }
}

/**
 * Reset PostHog (call on logout)
 */
export function resetPostHog() {
  if (typeof window === 'undefined') {
    return;
  }

  const ph = getPostHog();
  if (!ph) {
    return;
  }

  ph.reset();
}

/**
 * Get PostHog connection status (for debugging)
 */
export function getPostHogStatus() {
  if (typeof window === 'undefined') {
    return { initialized: false, reason: 'Server-side' };
  }

  const ph = getPostHog();
  if (!ph) {
    return { initialized: false, reason: 'PostHog not available' };
  }

  const isLoaded = ph.__loaded || (ph as any).has_opted_out_capturing === false;
  
  return {
    initialized: isLoaded,
    loaded: ph.__loaded,
    config: {
      api_host: (ph as any).config?.api_host,
      token: (ph as any).config?.token ? `${(ph as any).config.token.substring(0, 10)}...` : 'not set',
    },
    distinctId: ph.get_distinct_id(),
  };
}
