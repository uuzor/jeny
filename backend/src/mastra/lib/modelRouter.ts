// P3 model router (RESEARCH.md §5) + P5 SIE wiring.
// Default: SIE Serverless (GLM-5.3-Flash:relay, tool calling verified live)
// when SIE_API_KEY is set — no OpenAI/DeepSeek/NVIDIA key needed.
// Env overrides (all optional):
//   MODEL_PLANNER / MODEL_DECIDER / MODEL_VERIFIER / MODEL_FRONTIER
//     — Mastra 'provider/model' strings, or 'sie:<model-id>' for SIE.
// Fallback keeps OpenAI-only setups working at the cheap Luna tier.

import { sieModel, SIE_FLASH_MODEL, SIE_FAST_MODEL, SIE_FRONTIER_MODEL } from './sie'

export type ModelRole = 'planner' | 'decider' | 'verifier' | 'frontier'

export function hasSie(): boolean {
  return Boolean(process.env.SIE_API_KEY)
}

function cheapDefault(): string {
  if (process.env.DEEPSEEK_API_KEY) return 'deepseek/deepseek-flash'
  if (process.env.OPENROUTER_API_KEY) return 'openrouter/deepseek/deepseek-v4-flash'
  return 'openai/gpt-6-luna'
}

/** Resolve a role to a Mastra model: SIE provider instance by default. */
export function modelFor(role: ModelRole): any {
  const override = process.env[`MODEL_${role.toUpperCase()}`]
  if (override) {
    if (override.startsWith('sie:')) return sieModel(override.slice(4))
    return override
  }
  if (hasSie()) {
    if (role === 'planner') return sieModel(SIE_FLASH_MODEL)
    if (role === 'frontier') return sieModel(SIE_FRONTIER_MODEL)
    // decider/verifier: fast, non-reasoning model for structured output.
    return sieModel(SIE_FAST_MODEL)
  }
  if (role === 'frontier') return 'openai/gpt-6.1-sol'
  return cheapDefault()
}

/**
 * Dynamic planner model for the JenyAI agent.
 * Escalates only when the caller (server-side, never the model) marks the
 * job: requestContext.modelTier='frontier' or complexity='high'.
 */
export function plannerModel(requestContext?: { get: (k: string) => unknown }): any {
  const tier = requestContext?.get('modelTier')
  const complexity = requestContext?.get('complexity')
  if (tier === 'frontier' || complexity === 'high') return modelFor('frontier')
  const byo = requestContext?.get('byoModel')
  if (typeof byo === 'string' && /^(sie:)?[a-z0-9-]+\/[a-z0-9.:_-]+$/i.test(byo)) {
    return byo.startsWith('sie:') ? sieModel(byo.slice(4)) : byo
  }
  return modelFor('planner')
}

/** Stable, byte-identical system prefix — prompt-cache friendly (§5.2). */
export const STABLE_PREFIX = `You are JenyAI — a household planner that remembers the whole story.`
