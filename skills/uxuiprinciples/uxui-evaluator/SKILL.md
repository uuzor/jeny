---
name: uxui-evaluator
version: 1.0.0
description: Evaluate interface descriptions against 195 research-backed UX/UI principles. Returns structured findings with severity, remediation, and business impact. API key optional — enriched output requires uxuiprinciples.com API Access.
author: uxuiprinciples
homepage: https://uxuiprinciples.com
tags:
  - ux
  - ui
  - design
  - evaluation
  - principles
env:
  UXUI_API_KEY:
    description: API key from uxuiprinciples.com (pro tier unlocks all 195 principles, aiSummary, businessImpact, and vibeCodingPrompts)
    required: false
---

```toml
[toolbox.lookup_principle]
description = "Fetch principle metadata by slug from the uxuiprinciples API. Returns code, title, aiSummary, businessImpact, tags, and difficulty. Pro tier returns all 195 principles; free tier returns 12."
command = "curl"
args = ["-s", "-H", "Authorization: Bearer ${UXUI_API_KEY}", "https://uxuiprinciples.com/api/v1/principles?slug={slug}&include_content=false"]

[toolbox.list_principles_by_part]
description = "List all principles for a framework part. Parts: part-1 through part-6."
command = "curl"
args = ["-s", "-H", "Authorization: Bearer ${UXUI_API_KEY}", "https://uxuiprinciples.com/api/v1/principles?part={part}"]

[toolbox.audit]
description = "Run a full structured audit of an interface description against 195 UX principles. Returns findings, severity, remediation, smells detected, strengths, and an overall score. Requires API key (pro tier)."
command = "curl"
args = ["-s", "-X", "POST", "-H", "Authorization: Bearer ${UXUI_API_KEY}", "-H", "Content-Type: application/json", "-d", "{\"description\": \"{input}\"}", "https://uxuiprinciples.com/api/v1/audit"]
```

## What This Skill Does

Evaluate interface descriptions against the uxuiprinciples framework (195 research-backed principles, 6 parts). Return structured JSON findings: principle, severity, violation, remediation. Enrich via API when `UXUI_API_KEY` is set (`audit` first, else `lookup_principle`); otherwise apply internal knowledge with `api_enriched: false`.

## Framework Structure

| Part | Domain | Key Principles |
|------|--------|---------------|
| Part 1 | Foundations | Cognitive Load (F.1.1.02), Miller's Law (F.1.1.04), Chunking, Hick's Law (F.2.2.03), Mental Model (F.1.1.03), Serial Position (F.1.1.06) |
| Part 2 | Core Principles | Error Prevention (C.1.4.01), Consistency and Standards (C.1.1.01), feedback loops, user control, help and documentation |
| Part 3 | Design Systems | Progressive Disclosure (D.1.1.01), Visual Hierarchy (D.2.1.02), typography, colour, content hierarchy |
| Part 4 | Interface Patterns | Fitts's Law (I.2.2.02), Error Prevention in Forms (I.1.1.03), touch targets, mobile navigation, responsive design |
| Part 5 | AI-Native and Specialized | Conversational Flow (S.1.1.01), AI Transparency (S.1.3.01), Cognitive Load Calibration (F.1.3.01), automation bias prevention |
| Part 6 | Human-Centered Design | Accessibility, Inclusive Design, Trust Signals, Emotional Design, Ethical Patterns |

## Evaluation Workflow

1. **Classify** the interface (dashboard, form, onboarding, modal, navigation, settings, landing-page, checkout, empty-state, data-table, ai-chat, mobile-app, email, documentation). Note ambiguity in `interface_type_note`.
2. **Select parts** by type (dashboard: 1,2,4; form/checkout: 1,3,4; onboarding: 1,3,4,6; navigation: 1,2,4; ai-chat: 1,5,6; modal: 1,3; landing-page: 2,3,4,6). Always include Part 1.
3. **Identify violations** per part (density, hierarchy, interaction, trust/clarity, AI-specific signals).
4. **Enrich** via `audit`, else `lookup_principle`, else internal knowledge.
5. **Score**: start 100; critical -15, warning -7, suggestion -3 (floor 0). Bands: 85+ excellent, 65-84 good, 40-64 fair, 0-39 poor.
6. **Output JSON**: interface_type, interface_type_note, overall_score, band, findings[] (id, principle{code,slug,title,part}, severity, message, remediation, business_impact), strengths[], priority_fixes[], api_enriched, api_note. No prose.

## Severity Guidelines

critical = blocks task completion or causes abandonment; warning = measurably reduces conversion/satisfaction; suggestion = improvement opportunity.

## Edge Cases

Minimal description (<30 words): ask one clarifying question first. No violations: 2+ strengths, score 100. Multiple types: dominant + note. AI interface without AI signals: skip Part 5. Vague copy: evaluate observables only. API 403: internal knowledge, api_enriched false.
