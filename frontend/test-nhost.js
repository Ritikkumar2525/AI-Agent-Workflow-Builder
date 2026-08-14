const { NhostClient } = require('@nhost/nhost-js');

const nhost = new NhostClient({
  subdomain: 'local'
});

console.log('HTTP:', nhost.graphql.httpUrl);
console.log('WS:', nhost.graphql.wsUrl);
console.log('Auth:', nhost.auth.client.url);
