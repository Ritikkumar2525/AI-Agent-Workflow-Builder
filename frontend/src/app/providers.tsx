'use client';

import { ApolloProvider } from '@apollo/client/react';
import { createApolloClient } from '@/lib/apollo-client';
import { useMemo } from 'react';

export function Providers({ children }: { children: React.ReactNode }) {
  const apolloClient = useMemo(() => createApolloClient(), []);

  return (
    <ApolloProvider client={apolloClient}>
      {children}
    </ApolloProvider>
  );
}
