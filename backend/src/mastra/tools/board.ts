import { createTool } from '@mastra/core/tools'
import { z } from 'zod'
import { requireUserId, recordToolCall } from '../lib/requestUser'
import { withUserTx } from '../lib/db'

function traced<T>(context: any, name: string, args: unknown, res: T): T {
  recordToolCall(context, { name, args, result: res })
  return res
}

// Board tools (tasks + notes). These write to the USER'S OWN Board inside
// JenyAI — no external effect, so (like memory_save) no approval card is
// needed. RLS scopes every row to the requesting user; source_job_id links
// a created row back to the job that made it when the runner provides it.
function jobIdOf(context: any): string | null {
  const v = context?.requestContext?.get('jobId')
  return typeof v === 'string' && v ? v : null
}

function fail(err: any) {
  return { ok: false as const, error: String(err?.message ?? err).slice(0, 300) }
}

export const taskCreateTool = createTool({
  id: 'task_create',
  description:
    'Add a task to the user\'s Board (their own task list inside JenyAI). Use when the user asks to track, plan, or remember to do something. Set priority p0 (urgent today), p1 (important), or p2 (whenever).',
  inputSchema: z.object({
    title: z.string().min(1).max(300),
    detail: z.string().max(2000).optional(),
    due_at: z.string().max(64).optional().describe('RFC3339 due date/time, e.g. 2026-12-20T09:00:00Z'),
    priority: z.enum(['p0', 'p1', 'p2']).default('p2'),
  }),
  execute: async (inputData, context) => {
    const userId = requireUserId(context, 'task_create')
    try {
      const task = await withUserTx(userId, async (db) => {
        const { rows } = await db.query(
          `INSERT INTO tasks (user_id, title, detail, due_at, priority, source_job_id)
           VALUES ($1, $2, $3, $4, $5, $6)
           RETURNING id, title, detail, status, due_at, priority`,
          [
            userId,
            inputData.title.trim(),
            (inputData.detail || '').slice(0, 2000),
            inputData.due_at || null,
            inputData.priority,
            jobIdOf(context),
          ],
        )
        return rows[0]
      })
      return traced(context, 'task_create', inputData, { ok: true as const, task })
    } catch (err) {
      return traced(context, 'task_create', inputData, fail(err))
    }
  },
})

export const taskListTool = createTool({
  id: 'task_list',
  description: 'List the user\'s Board tasks (open by default). Check this before creating a task to avoid duplicates.',
  inputSchema: z.object({
    status: z.enum(['open', 'done', 'all']).default('open'),
  }),
  execute: async (inputData, context) => {
    const userId = requireUserId(context, 'task_list')
    try {
      const tasks = await withUserTx(userId, async (db) => {
        const { rows } = await db.query(
          `SELECT id, title, detail, status, due_at, priority, created_at FROM tasks
            WHERE ($1 = 'all' OR status = $1) ORDER BY created_at DESC LIMIT 20`,
          [inputData.status],
        )
        return rows
      })
      return traced(context, 'task_list', inputData, { ok: true as const, tasks })
    } catch (err) {
      return traced(context, 'task_list', inputData, fail(err))
    }
  },
})

export const taskCompleteTool = createTool({
  id: 'task_complete',
  description: 'Mark one of the user\'s Board tasks done by id (from task_list).',
  inputSchema: z.object({ id: z.string().uuid() }),
  execute: async (inputData, context) => {
    const userId = requireUserId(context, 'task_complete')
    try {
      const task = await withUserTx(userId, async (db) => {
        const { rows } = await db.query(
          `UPDATE tasks SET status = 'done', updated_at = now()
            WHERE id = $1 RETURNING id, title, status`,
          [inputData.id],
        )
        return rows[0] ?? null
      })
      return traced(context, 'task_complete', inputData, task ? { ok: true as const, task } : { ok: false as const, error: 'task_not_found' })
    } catch (err) {
      return traced(context, 'task_complete', inputData, fail(err))
    }
  },
})

export const noteCreateTool = createTool({
  id: 'note_create',
  description:
    'Add a note to the user\'s Board notes (quick jottings inside JenyAI). Use when the user asks to jot, save, or note something down that is not a durable memory fact.',
  inputSchema: z.object({
    title: z.string().max(200).optional(),
    body: z.string().min(1).max(5000),
  }),
  execute: async (inputData, context) => {
    const userId = requireUserId(context, 'note_create')
    try {
      const note = await withUserTx(userId, async (db) => {
        const { rows } = await db.query(
          `INSERT INTO notes (user_id, title, body) VALUES ($1, $2, $3)
           RETURNING id, title, body, created_at`,
          [userId, (inputData.title || '').slice(0, 200), inputData.body.slice(0, 5000)],
        )
        return rows[0]
      })
      return traced(context, 'note_create', inputData, { ok: true as const, note })
    } catch (err) {
      return traced(context, 'note_create', inputData, fail(err))
    }
  },
})

export const noteListTool = createTool({
  id: 'note_list',
  description: 'List the user\'s recent Board notes, newest first.',
  inputSchema: z.object({}),
  execute: async (_inputData, context) => {
    const userId = requireUserId(context, 'note_list')
    try {
      const notes = await withUserTx(userId, async (db) => {
        const { rows } = await db.query(
          `SELECT id, title, body, created_at FROM notes ORDER BY created_at DESC LIMIT 20`,
          [],
        )
        return rows
      })
      return traced(context, 'note_list', {}, { ok: true as const, notes })
    } catch (err) {
      return traced(context, 'note_list', {}, fail(err))
    }
  },
})
