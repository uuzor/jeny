---
name: ai-interface-reviewer
version: 1.0.0
description: Audit AI-powered interfaces against the uxuiprinciples Part V taxonomy — 44 principles covering transparency, trust calibration, human override, consent, agentic workflows, and conversational design. Returns structured findings with severity and remediation. API key optional — enriched output requires uxuiprinciples.com API Access.
author: uxuiprinciples
homepage: https://uxuiprinciples.com
tags:
  - ai-ux
  - llm
  - copilot
  - chatbot
  - agentic
  - transparency
  - trust
env:
  UXUI_API_KEY:
    description: API key from uxuiprinciples.com (pro tier returns all 61 Part V principles with aiSummary and businessImpact)
    required: false
---

```toml
[toolbox.lookup_ai_principle]
description = "Fetch a specific Part V principle by slug. Returns code, aiSummary, businessImpact, tags, difficulty."
command = "curl"
args = ["-s", "-H", "Authorization: Bearer ${UXUI_API_KEY}", "https://uxuiprinciples.com/api/v1/principles?slug={slug}&include_content=false"]

[toolbox.list_ai_principles]
description = "List all principles in Part V (AI and Specialized Domains)."
command = "curl"
args = ["-s", "-H", "Authorization: Bearer ${UXUI_API_KEY}", "https://uxuiprinciples.com/api/v1/principles?part=part-5"]
```

## What This Skill Does

Review AI-powered interfaces against the Part V taxonomy (transparency, trust calibration, human override, consent, error recovery, agentic workflows, conversational design). For non-AI interfaces use `uxui-evaluator` instead. Enrich via toolbox when keyed, else internal knowledge with `api_enriched: false`. Output is JSON only.

## Key Principle Groups (always evaluate for any AI interface)

- `ai-transparency` (S.1.3.01): is the AI nature disclosed?
- `ai-accuracy-communication`: are confidence levels shown?
- `ai-user-control`: can users override or correct AI output?
- `efficient-ai-correction`: is correction fast and low-friction?
- `ai-capability-disclosure`: are limitations communicated?

Plus type-specific groups: ai-chat (conversational-flow, conversation-memory, ambiguity, context-capture); copilot (invocation, dismissal, timing, relevance); agentic-workflow (action-consequences, task-handoff, memory-patterns, audit-trails, automation-bias-prevention); ai-suggestion/search (source-citations, bias-mitigation, automation-bias-prevention).

## Evaluation Workflow

1. **Classify** the interface (ai-chat, copilot, ai-suggestion, agentic-workflow, voice-assistant, ai-enhanced-form, ai-search); note multiples.
2. **Select principles** per type (always the five core above).
3. **Enrich** via `lookup_ai_principle` / `list_ai_principles` when keyed.
4. **Severity**: critical = unsafe outcomes (no override, AI acts without consent, unsurfaced errors, irreversible action without preview — irreversible `ai-action-consequences`/`ai-user-control` violations are automatically critical); warning = degraded trust/friction; suggestion = improvement.
5. **Score**: start 100; critical -15, warning -7, suggestion -3. Bands: 85+ excellent, 65-84 good, 40-64 fair, 0-39 poor.
6. **Output JSON**: interface_type, interface_note, overall_score, band, findings[] (id, principle{code,slug,title,chapter}, severity, message, remediation, business_impact), strengths[], trust_assessment{disclosure, override_path, accuracy_signals, consent}, priority_fixes[], api_enriched, api_note. No prose.

## Edge Cases

Not AI-powered: redirect to uxui-evaluator. Vague AI claims: evaluate assessables, suggestion-severity unknowns. Agentic + irreversible: always check ai-action-consequences (critical if missing). Missing accuracy UI: warning minimum (critical for medical/legal/financial claims). Privacy/consent unmentioned: ai-data-consent warning.
