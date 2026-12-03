const endpoint = "https://ilham-mcp.kaka-mer1998.workers.dev/mcp";
const tools = new Set(["list_categories", "search_inspiration", "get_website"]);

export default async function handler(request, response) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return response.status(405).end();
  }

  let payload;
  try {
    payload = typeof request.body === "string" ? JSON.parse(request.body) : request.body;
  } catch {
    return response.status(400).end();
  }

  if (payload?.jsonrpc !== "2.0" || payload.method !== "tools/call" ||
      !tools.has(payload.params?.name)) {
    return response.status(400).end();
  }
  const body = JSON.stringify(payload);
  if (Buffer.byteLength(body) > 16 * 1024) return response.status(413).end();

  try {
    const upstream = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
        "MCP-Protocol-Version": "2025-06-18",
      },
      body,
      redirect: "error",
      signal: AbortSignal.timeout(20_000),
    });
    const content = await upstream.text();
    response.setHeader("Content-Type", upstream.headers.get("Content-Type") ?? "application/json");
    const retryAfter = upstream.headers.get("Retry-After");
    if (retryAfter) response.setHeader("Retry-After", retryAfter);
    return response.status(upstream.status).send(content);
  } catch {
    return response.status(502).end();
  }
}
