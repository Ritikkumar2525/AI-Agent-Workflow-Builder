export async function query(gql: string, variables: any = {}): Promise<any> {
  const url = process.env.HASURA_GRAPHQL_GRAPHQL_URL || process.env.NHOST_GRAPHQL_URL || 'http://graphql:8080/v1/graphql';
  const adminSecret = process.env.NHOST_ADMIN_SECRET || '';

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-hasura-admin-secret': adminSecret
    },
    body: JSON.stringify({ query: gql, variables })
  });

  if (!response.ok) {
    throw new Error(`GraphQL query failed with status ${response.status}`);
  }

  const result = await response.json();
  if (result.errors) {
    throw new Error(`GraphQL errors: ${JSON.stringify(result.errors)}`);
  }

  return result;
}

export async function mutation(gql: string, variables: any = {}): Promise<any> {
  return query(gql, variables);
}
