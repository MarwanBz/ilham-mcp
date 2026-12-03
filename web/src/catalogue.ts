export type Category = { slug: string; name: string; url: string };
export type Reference = {
  slug: string;
  name: string;
  ilhamUrl: string;
  category: Category | null;
  thumbnailUrl: string | null;
};
export type Screenshot = { index: number; url: string; alt: string | null };
export type Website = Omit<Reference, "thumbnailUrl"> & {
  fonts: string[];
  colors: string[];
  sourceUrl: string | null;
  screenshots: Screenshot[];
};

const tools = ["list_categories", "search_inspiration", "get_website"] as const;
let requestId = 0;

export async function callTool<T>(
  name: typeof tools[number],
  args: Record<string, unknown> = {},
  signal?: AbortSignal,
): Promise<T> {
  const response = await fetch("/mcp", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
      "MCP-Protocol-Version": "2025-06-18",
    },
    body: JSON.stringify({ jsonrpc: "2.0", id: ++requestId, method: "tools/call", params: { name, arguments: args } }),
    signal,
  });
  if (!response.ok) throw new Error(response.status === 429 ? "طلبات كثيرة. جرّب بعد قليل." : "تعذّر الاتصال بإلهام.");
  const { result } = await response.json();
  if (result?.isError || !result?.structuredContent) throw new Error("تعذّر جلب البيانات من إلهام.");
  return result.structuredContent as T;
}

export function previewUrl(value: string | null | undefined) {
  return value?.replace(/^https:\/\/ilham\.b-cdn\.net\/screenshots\//, "https://ilham.io/screenshots/");
}
