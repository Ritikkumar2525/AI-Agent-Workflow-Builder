import { createClient } from '@nhost/nhost-js';

const subdomain = process.env.NEXT_PUBLIC_NHOST_SUBDOMAIN || 'local';
const region = process.env.NEXT_PUBLIC_NHOST_REGION || '';

const nhost = createClient({
  subdomain,
  ...(region ? { region } : {})
});

export { nhost };

// Helper to get the GraphQL URL for Apollo client
export function getGraphqlHttpUrl(): string {
  return nhost.graphql.url;
}

export function getGraphqlWsUrl(): string {
  return nhost.graphql.url.replace(/^http/, 'ws');
}

export function getAccessToken(): string | null {
  // In nhost v4, session is managed differently
  // We store the token ourselves after sign-in
  if (typeof window !== 'undefined') {
    return localStorage.getItem('nhost_access_token');
  }
  return null;
}

export function setAccessToken(token: string | null): void {
  if (typeof window !== 'undefined') {
    if (token) {
      localStorage.setItem('nhost_access_token', token);
    } else {
      localStorage.removeItem('nhost_access_token');
    }
  }
}

export function getRefreshToken(): string | null {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('nhost_refresh_token');
  }
  return null;
}

export function setRefreshToken(token: string | null): void {
  if (typeof window !== 'undefined') {
    if (token) {
      localStorage.setItem('nhost_refresh_token', token);
    } else {
      localStorage.removeItem('nhost_refresh_token');
    }
  }
}
