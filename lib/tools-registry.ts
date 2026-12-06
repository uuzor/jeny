// Shared tool registry (mirrors backend/src/mastra/lib/toolLoader.ts).
// Read tools are agent-callable; write operations are approval-only and
// never appear as agent tools (see backend tools/nango.ts ALLOWLIST).
export const TOOL_REGISTRY = [
  { id: "gmail", integration: "gmail", name: "Gmail", tools: ["gmail_search", "gmail_read"] },
  { id: "calendar", integration: "google-calendar", name: "Calendar", tools: ["calendar_list"] },
  { id: "notion", integration: "notion", name: "Notion", tools: ["notion_search"] },
] as const;

export type ToolRegistryId = (typeof TOOL_REGISTRY)[number]["id"];

export function isToolRegistryId(v: unknown): v is ToolRegistryId {
  return TOOL_REGISTRY.some((t) => t.id === v);
}
