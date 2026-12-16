// Workers entry: the OpenNext app, plus the daily scheduled job
import { default as app } from "./.open-next/worker.js";

export default {
  fetch: app.fetch,

  // Runs the daily job through its own route, authenticated like any other scheduler
  async scheduled(_controller, env, ctx) {
    const request = new Request(`${env.APP_URL}/api/cron/daily`, { headers: { authorization: `Bearer ${env.CRON_SECRET}` } });
    const response = await app.fetch(request, env, ctx);
    if (!response.ok) throw new Error(`Daily job failed with status ${response.status}`);
  },
};
