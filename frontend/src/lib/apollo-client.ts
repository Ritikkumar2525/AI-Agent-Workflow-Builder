import { ApolloClient, InMemoryCache, createHttpLink, split } from '@apollo/client';
import { GraphQLWsLink } from '@apollo/client/link/subscriptions';
import { createClient as createWsClient } from 'graphql-ws';
import { getMainDefinition } from '@apollo/client/utilities';
import { setContext } from '@apollo/client/link/context';
import { getGraphqlHttpUrl, getGraphqlWsUrl, getAccessToken, getRefreshToken, setAccessToken, setRefreshToken, nhost } from './nhost';

function decodeJwtPayload(token: string): any {
  try {
    return JSON.parse(atob(token.split('.')[1]));
  } catch {
    return null;
  }
}

async function getValidToken(): Promise<string | null> {
  const token = getAccessToken();
  if (!token) return null;
  
  const payload = decodeJwtPayload(token);
  if (!payload || !payload.exp) return token;

  const expiry = payload.exp * 1000;
  const isExpired = Date.now() > expiry - 60000; // Buffer of 60 seconds

  if (isExpired) {
    const refreshToken = getRefreshToken();
    if (refreshToken) {
      try {
        const res = await nhost.auth.refreshSession(refreshToken);
        if (res.session) {
          setAccessToken(res.session.accessToken);
          setRefreshToken(res.session.refreshToken || null);
          return res.session.accessToken;
        }
      } catch (err) {
        console.error('Failed to refresh token:', err);
      }
    }
    // If refresh fails, clear tokens so the user is forced to log in again
    setAccessToken(null);
    setRefreshToken(null);
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
    return null;
  }
  
  return token;
}

export function createApolloClient() {
  const httpLink = createHttpLink({
    uri: getGraphqlHttpUrl(),
  });

  const authLink = setContext(async (_, { headers }) => {
    const token = await getValidToken();
    return {
      headers: {
        ...headers,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    };
  });

  // Only create ws link on client side
  if (typeof window === 'undefined') {
    return new ApolloClient({
      link: authLink.concat(httpLink),
      cache: new InMemoryCache(),
      ssrMode: true,
    });
  }

  const wsLink = new GraphQLWsLink(
    createWsClient({
      url: getGraphqlWsUrl(),
      connectionParams: async () => {
        const token = await getValidToken();
        return {
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        };
      },
    })
  );

  const splitLink = split(
    ({ query }) => {
      const definition = getMainDefinition(query);
      return (
        definition.kind === 'OperationDefinition' &&
        definition.operation === 'subscription'
      );
    },
    wsLink,
    authLink.concat(httpLink)
  );

  return new ApolloClient({
    link: splitLink,
    cache: new InMemoryCache(),
  });
}
