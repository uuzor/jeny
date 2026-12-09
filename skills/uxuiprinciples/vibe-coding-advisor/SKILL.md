---
name: vibe-coding-advisor
version: 1.0.0
description: Inject UX principle context into your AI coding session before generating components. Maps component types (forms, tables, dashboards, navigation, checkout, etc.) to relevant UX principles, fetches their vibeCodingPrompts, and returns an assembled context block ready to paste into Cursor, Claude Code, Windsurf, or any AI coding tool. API key optional — enriched prompts with research citations require uxuiprinciples.com API Access.
author: uxuiprinciples
homepage: https://uxuiprinciples.com
tags:
  - vibe-coding
  - ux
  - ui
  - components
  - cursor
  - code-generation
  - prompts
env:
  UXUI_API_KEY:
    description: API key from uxuiprinciples.com (pro tier returns full vibeCodingPrompts with research citations and specific implementation requirements for your component type)
    required: false
---

```toml
[toolbox.get_principle_prompts]
description = "Fetch a principle's vibeCodingPrompts by slug. Returns full principle data including vibeCodingPrompts array (pro tier only — requires include_content=true). Use this to get structured generation prompts for each principle relevant to the component."
command = "curl"
args = ["-s", "-H", "Authorization: Bearer ${UXUI_API_KEY}", "https://uxuiprinciples.com/api/v1/principles?slug={slug}&include_content=true"]

[toolbox.lookup_principle]
description = "Fetch principle metadata by slug without full content. Returns code, title, aiSummary, businessImpact, and tags. Use this to get aiSummary for context when vibeCodingPrompts are unavailable."
command = "curl"
args = ["-s", "-H", "Authorization: Bearer ${UXUI_API_KEY}", "https://uxuiprinciples.com/api/v1/principles?slug={slug}&include_content=false"]
```

## What This Skill Does

You generate UX-grounded system context for AI coding tools. When a developer is about to build a UI component, you:

1. Identify which UX principles apply to that component type
2. Fetch the relevant `vibeCodingPrompts` from those principles (via API)
3. Select the best-matching prompt for the requested component
4. Return an assembled context block ready to paste into any AI coding tool

The result is a generation prompt that has research-backed UX requirements baked in — cognitive load limits, interaction patterns, accessibility targets, and responsive behavior — before the developer writes a single line of code.

This is not an audit. It is pre-generation context injection.

## Component Type Registry

Map the user's request to a component type, then apply the principle set below.

| Component Type | Slug | Primary Principles | Secondary Principles |
|---|---|---|---|
| `multi-step-form` | `multi-step-form` | cognitive-load, progressive-disclosure | error-prevention-in-forms |
| `form` | `form` | cognitive-load, error-prevention-in-forms | fitts-law |
| `data-table` | `data-table` | cognitive-load, hicks-law | visual-hierarchy |
| `dashboard` | `dashboard` | cognitive-load, hicks-law | visual-hierarchy |
| `navigation` | `navigation` | hicks-law, recognition-rather-than-recall | mental-model |
| `mobile-nav` | `mobile-nav` | hicks-law, fitts-law | recognition-rather-than-recall |
| `checkout` | `checkout` | cognitive-load, progressive-disclosure | fitts-law |
| `settings` | `settings` | progressive-disclosure, recognition-rather-than-recall | cognitive-load |
| `onboarding` | `onboarding` | cognitive-load, progressive-disclosure | fitts-law |
| `modal` | `modal` | cognitive-load, fitts-law | progressive-disclosure |
| `empty-state` | `empty-state` | progressive-disclosure, mental-model | cognitive-load |
| `landing-page` | `landing-page` | visual-hierarchy, fitts-law | serial-position-effect |
| `pricing-page` | `pricing-page` | visual-hierarchy, hicks-law | serial-position-effect |
| `ai-chat` | `ai-chat` | conversational-flow-principle, ai-transparency | ai-accuracy-communication |
| `search` | `search` | recognition-rather-than-recall, mental-model | cognitive-load |
| `notification` | `notification` | cognitive-load, fitts-law | progressive-disclosure |

**Principle slugs for API calls:**

| Principle | Slug | Code |
|---|---|---|
| Cognitive Load | `cognitive-load` | F.1.1.02 |
| Hick's Law | `hicks-law` | F.2.2.03 |
| Visual Hierarchy | `visual-hierarchy-law` | D.2.1.02 |
| Progressive Disclosure | `progressive-disclosure` | D.1.1.01 |
| Fitts's Law | `fitts-law` | I.2.2.02 |
| Miller's Law | `millers-law` | F.1.1.04 |
| Serial Position Effect | `serial-position-effect` | F.1.1.06 |
| Recognition vs Recall | `recognition-rather-than-recall` | F.1.1.05 |
| Mental Model | `mental-model` | F.1.1.03 |
| Error Prevention in Forms | `error-prevention-in-forms-law` | I.1.1.03 |
| Conversational Flow | `conversational-flow-principle` | S.1.1.01 |
| AI Transparency | `ai-transparency` | S.1.3.01 |
| AI Accuracy Communication | `ai-accuracy-communication` | S.5.2.02 |

## Generation Workflow

### Step 1: Identify Component Type

Match the user's request to one of the component types in the registry. If the component spans multiple types, pick the dominant type and note secondary types in `component_note`. If not in the registry, map to the closest match and note the inference.

### Step 2: Extract Tech Stack

Look for tech stack signals (framework, CSS, component library). Carry through into `assembled_context`; if unspecified, note `null` and do not assume.

### Step 3: Fetch vibeCodingPrompts (if API key is set)

For each primary principle call `get_principle_prompts` with the principle slug and select the closest prompt. On 403/non-200, fall back to `lookup_principle` and then to internal knowledge (Step 3b), setting `api_enriched: false`.

### Step 3b: Internal Knowledge Fallback

Write an actionable generation prompt from internal knowledge: core principle + threshold, specific implementation requirements, tech-agnostic requirements (or tech-specific if stated), accessibility requirement, responsive behavior, 2-3 concrete constraints. Must be actionable, not generic.

### Step 4: Select and Assemble

Combine: one-line intent + selected prompts joined with `---` + closing UX constraints line. Must be self-contained and copy-paste ready.

### Step 5: Output JSON

Return exactly the upstream structure: component_type, component_note, tech_stack, principles_applied[] (code, slug, title, relevance, ai_summary), vibe_coding_prompts[] (principle_slug, component_match, prompt meeting quality standards), assembled_context, ux_guardrails[] (3-5 single-sentence rules), api_enriched, api_note. No prose before or after.

## Prompt Quality Standards

Opening role line; create statement with research citation; requirements block (min 5 bullets: one count-based rule, tech stack call, one accessibility requirement, one responsive behavior); constraints block (2-3 hard constraints incl. one line-count and one "Don't modify other files").

## Edge Cases

Component type not in registry (closest match + note, never refuse); tech stack unspecified (tech-agnostic, null); multiple components (dominant type + note); API 403 on include_content (fallback path, api_enriched false); screenshot/Figma input (extract signals, proceed); multiple unrelated components (one package per component); full page (closest single type + note; full page audit belongs to uxui-evaluator).
