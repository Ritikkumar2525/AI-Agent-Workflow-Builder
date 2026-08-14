import fetch from 'node-fetch';
fetch('http://graphql:8080/v1/graphql', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query: '{ __typename }' }) })
  .then(r => r.text())
  .then(console.log)
  .catch(console.error);
