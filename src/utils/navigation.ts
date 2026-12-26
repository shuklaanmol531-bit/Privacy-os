/**
 * Navigation Utilities
 * Type-safe navigation helpers for dynamic routes
 */

/**
 * Generate a policy details route
 */
export function getPolicyRoute(policyId: string): string {
  return `/policy/${policyId}`;
}

/**
 * Generate a policy edit route
 */
export function getPolicyEditRoute(policyId: string): string {
  return `/policy/${policyId}/edit`;
}

/**
 * Generate an application details route
 */
export function getApplicationRoute(appId: string): string {
  return `/application/${appId}`;
}

/**
 * Generate a policy create route with optional app ID
 */
export function getPolicyCreateRoute(appId?: string): string {
  if (appId) {
    return `/policy/create?appId=${appId}`;
  }
  return '/policy/create';
}
