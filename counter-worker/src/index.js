
const ALLOWED_ORIGIN = "https://baotangsoquangdien.pages.dev";

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";

    const headers = {
      "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Content-Type": "application/json"
    };

    if (origin !== ALLOWED_ORIGIN) {
      return new Response("Forbidden", { status: 403 });
    }

    if (request.method === "OPTIONS") {
      return new Response(null, { headers });
    }

    const id = env.COUNTER.idFromName("baotang-so-quang-dien");
    const stub = env.COUNTER.get(id);
    const response = await stub.fetch(request);

    const result = new Response(response.body, response);

    for (const [key, value] of Object.entries(headers)) {
      result.headers.set(key, value);
    }

    return result;
  }
};

export class CounterDO {
  constructor(ctx, env) {
    this.ctx = ctx;
  }

  async fetch(request) {
    const url = new URL(request.url);
    const now = Date.now();

    let total = await this.ctx.storage.get("total") || 0;
    let online = await this.ctx.storage.get("online") || {};

    for (const [id, time] of Object.entries(online)) {
      if (now - time > 60000) delete online[id];
    }

    if (request.method === "POST") {
  let data = {};

  if (url.pathname === "/heartbeat" || url.pathname === "/leave") {
    data = await request.json();
  }

      if (url.pathname === "/visit") {
        total++;
        await this.ctx.storage.put("total", total);
      }

      if (url.pathname === "/heartbeat" && data.id) {
        online[data.id] = now;
      }

      if (url.pathname === "/leave" && data.id) {
        delete online[data.id];
      }

      await this.ctx.storage.put("online", online);
    }

    return Response.json({
      total,
      online: Object.keys(online).length
    });
  }
}
