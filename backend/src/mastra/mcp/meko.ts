import { MCPClient } from '@mastra/mcp'

// Meko is a REMOTE MCP server over Streamable HTTP (no local bridge).
// URL + key from backend/.env — see task.md Phase 2.
export const mekoClient = new MCPClient({
  id: 'meko-client',
  servers: {
    meko: {
      url: new URL(process.env.MEKO_MCP_URL || 'https://mcp.mekodata.ai/mcp'),
      requestInit: {
        headers: {
          Authorization: `Bearer ${process.env.MEKO_DATA_API_KEY || ''}`,
        },
      },
    },
  },
})
