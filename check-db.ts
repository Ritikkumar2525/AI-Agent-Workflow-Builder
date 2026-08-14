import { query } from './functions/_lib/graphql-client';

async function main() {
  const res = await query(`
    query {
      workflow_steps(order_by: { created_at: desc }, limit: 10) {
        id
        step_type
        config
      }
    }
  `);
  console.log(JSON.stringify(res.data.workflow_steps, null, 2));
}
main().catch(console.error);
