import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { createServer } from "./server";
import { createSource } from "./source";

interface Env {
  SCREENSHOTS_ENABLED: string;
  MCP_RATE_LIMIT: { limit(input: { key: string; cost?: number }): Promise<{ success: boolean }> };
}

const source = createSource();

// Screenshot delivery transfers large upstream images, so those calls spend
// more of a caller's rate budget than cached metadata reads. Unparsable or
// non-call bodies cost the default unit.
async function rateLimitCost(request: Request): Promise<number> {
  try {
    const body = await request.clone().json() as {
      method?: string;
      params?: { name?: string; arguments?: { includeImages?: boolean } };
    };
    if (body.method !== "tools/call") return 1;
    if (body.params?.name === "view_screenshot") return 5;
    if (body.params?.name === "compare_references" && body.params.arguments?.includeImages) return 3;
    return 1;
  } catch {
    return 1;
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname !== "/mcp") return new Response("MCP endpoint: /mcp", { status: 404 });
    const origin = request.headers.get("origin");
    if (origin && origin !== url.origin) return new Response("Forbidden origin", { status: 403 });
    if (request.method !== "POST") {
      return new Response("This endpoint uses stateless POST requests.", { status: 405, headers: { Allow: "POST" } });
    }
    const key = request.headers.get("CF-Connecting-IP") ?? "local";
    if (!(await env.MCP_RATE_LIMIT.limit({ key, cost: await rateLimitCost(request) })).success) {
      return new Response("Rate limit exceeded", { status: 429, headers: { "Retry-After": "60" } });
    }
    const server = createServer(source, env.SCREENSHOTS_ENABLED === "true");
    const transport = new WebStandardStreamableHTTPServerTransport({
      sessionIdGenerator: undefined, enableJsonResponse: true, maxRequestBodySize: 16 * 1024,
    });
    await server.connect(transport);
    try {
      return await transport.handleRequest(request);
    } finally {
      await server.close();
    }
  },
} satisfies ExportedHandler<Env>;
