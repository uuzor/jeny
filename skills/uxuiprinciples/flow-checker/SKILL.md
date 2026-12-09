---
name: flow-checker
version: 1.0.0
description: Run preflight and postflight checklists against UX flows before you design and before you ship. Covers onboarding, forms, pricing, dashboards, and empty states. Returns structured findings with severity and smell linkage. Requires uxuiprinciples.com API Access (pro tier).
author: uxuiprinciples
homepage: https://uxuiprinciples.com
tags:
  - ux
  - flows
  - checklist
  - preflight
  - postflight
  - qa
env:
  UXUI_API_KEY:
    description: API key from uxuiprinciples.com (pro tier required — flows are not available on free tier)
    required: false
---

```toml
[toolbox.get_flow]
description = "Fetch a specific flow checklist by ID. Returns preflight questions, postflight checks, key principles, and common smells. Flow IDs: onboarding, forms, pricing, dashboard, empty-states."
command = "curl"
args = ["-s", "-H", "Authorization: Bearer ${UXUI_API_KEY}", "https://uxuiprinciples.com/api/v1/flows?id={flow_id}"]

[toolbox.list_flows]
description = "List all available flow checklists with their IDs, metric targets, and common smell associations."
command = "curl"
args = ["-s", "-H", "Authorization: Bearer ${UXUI_API_KEY}", "https://uxuiprinciples.com/api/v1/flows"]
```

## What This Skill Does

Two-phase checklist audits for user flows (onboarding, forms, pricing, dashboard, empty-states). Preflight (before design): strategic questions exposing hidden constraints. Postflight (before ship): binary verification items mapped to smells with severity; any critical fail blocks shipping. Requires pro API key for live data; without one, run checklists from internal knowledge and set `api_enriched: false`.

Flows evaluate the path, not screens — use alongside uxui-evaluator (screen-level) and interface-auditor (smell detection).

## Audit Workflow

1. **Identify flow type** (onboarding, forms, pricing, dashboard, empty-states); note secondary flows. No match: ask which is closest.
2. **Fetch** via `get_flow` when keyed; else internal knowledge.
3. **Preflight**: per question — answered (quote evidence), unanswered (gap + recommendation), partial.
4. **Postflight** (designed flows only): per check — pass/fail/unknown. `ship_ready` false if any critical fails.
5. **Output JSON**: flow_id, flow_name, flow_note, metric_target, phase, preflight{summary, items[{id, question, why, linked_principle, status, evidence, recommendation}], gaps[]}, postflight{summary, ship_ready, items[{id, check, linked_smell, severity, status, evidence, recommendation}], critical_failures[], high_failures[]}, key_principles[], common_smells[], api_enriched, api_note. No prose.
