// Workers entry: the OpenNext app, plus the daily scheduled job
// @ts-expect-error The OpenNext build output has no type declarations
import { default as app } from "./.open-next/worker.js";

export default {
  fetch: app.fetch,

  // Runs the daily job through its own route, authenticated like any other scheduler
  async scheduled(_controller: ScheduledController, env: CloudflareEnv, ctx: ExecutionContext) {
    const request = new Request(`${env.APP_URL}/api/cron/daily`, { headers: { authorization: `Bearer ${env.CRON_SECRET}` } });
    const response = await app.fetch(request, env, ctx);
    if (!response.ok) throw new Error(`Daily job failed with status ${response.status}`);
  },
} satisfies ExportedHandler<CloudflareEnv>;
