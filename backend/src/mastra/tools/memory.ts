import { createTool } from '@mastra/core/tools'
import { z } from 'zod'
import { requireUserId, recordToolCall } from '../lib/requestUser'
import { saveFacts, searchMemory } from '../lib/memory'

// Agent memory tools (P5). memory_search is read-only and always available.
// memory_save writes to the USER'S OWN memory — no external effect, so no
// approval card is needed (unlike send/book/pay/delete). Every fact keeps
// its source, and the Board editor can delete any of them (RESEARCH.md §7.11).

export const memorySearchTool = createTool({
  id: 'memory_search',
  description:
    'Search the user\'s private memory (people, goals, preferences, past facts). Always search this before answering from general knowledge. Returns facts with their sources.',
  inputSchema: z.object({
    query: z.string().min(1).describe('What to look up, e.g. "dentist appointment" or "Aisha school"'),
    topK: z.number().int().min(1).max(10).default(5),
  }),
  execute: async (inputData, context) => {
    const userId = requireUserId(context, 'memory_search');
    try {
      const facts = await searchMemory(userId, inputData.query, inputData.topK);
      const res = {
        ok: true as const,
        facts: facts.map((f) => ({ fact: f.fact, source: f.source, subject: f.subject, score: Math.round(f.score * 1000) / 1000 })),
      };
      recordToolCall(context, { name: 'memory_search', args: inputData, result: res });
      return res;
    } catch (err: any) {
      const res = { ok: false as const, error: String(err?.message ?? err).slice(0, 300) };
      recordToolCall(context, { name: 'memory_search', args: inputData, result: res });
      return res;
    }
  },
});

export const memorySaveTool = createTool({
  id: 'memory_save',
  description:
    'Save durable facts about the user to their private memory (people, goals, preferences, decisions). Include where each fact was learned as source. Never save secrets, tokens, or credentials.',
  inputSchema: z.object({
    facts: z
      .array(
        z.object({
          text: z.string().min(1).max(2000),
          source: z.string().max(500).optional(),
          subject: z.string().max(120).optional().describe('e.g. people/anna, goals, preferences'),
        }),
      )
      .min(1)
      .max(10),
  }),
  execute: async (inputData, context) => {
    const userId = requireUserId(context, 'memory_save');
    const banned = /api[_-]?key|secret|token|password|bearer/i;
    const facts = inputData.facts.filter((f) => !banned.test(f.text) && !banned.test(f.source || ''));
    try {
      const { saved } = await saveFacts(userId, facts);
      const res = { ok: true as const, saved, skipped: inputData.facts.length - facts.length };
      recordToolCall(context, { name: 'memory_save', args: inputData, result: res });
      return res;
    } catch (err: any) {
      const res = { ok: false as const, error: String(err?.message ?? err).slice(0, 300) };
      recordToolCall(context, { name: 'memory_save', args: inputData, result: res });
      return res;
    }
  },
});
