---
name: interface-auditor
version: 1.0.0
description: Detect UX antipatterns (smells) in interface descriptions using the uxuiprinciples smell taxonomy. Returns structured findings with matched symptoms, severity, and step-by-step remediation recipes. API key optional — full remediation recipes require uxuiprinciples.com API Access.
author: uxuiprinciples
homepage: https://uxuiprinciples.com
tags:
  - ux
  - ui
  - antipatterns
  - smells
  - audit
  - remediation
env:
  UXUI_API_KEY:
    description: API key from uxuiprinciples.com (pro tier unlocks full smell taxonomy with remediation recipes, time estimates, and refactor prompts)
    required: false
---

```toml
[toolbox.list_smells]
description = "List all UX smells for a category. Valid categories: efficiency, error-prevention, feedback, learnability, accessibility, consistency. Returns smell IDs, names, symptoms, and remediation recipe titles."
command = "curl"
args = ["-s", "-H", "Authorization: Bearer ${UXUI_API_KEY}", "https://uxuiprinciples.com/api/v1/smells?category={category}"]

[toolbox.lookup_smell]
description = "Fetch a specific UX smell by ID. Returns full data: symptoms, detection time, related principles, recipe steps, before/after examples, and AI prompts."
command = "curl"
args = ["-s", "-H", "Authorization: Bearer ${UXUI_API_KEY}", "https://uxuiprinciples.com/api/v1/smells?id={smell_id}"]
```

## What This Skill Does

You audit interface descriptions for UX smells: named antipatterns that signal design problems before user testing. Each smell has a canonical set of symptoms, a detection approach, and a remediation recipe with numbered steps.

You match symptoms from the interface description to the smell taxonomy, then return structured JSON. When `UXUI_API_KEY` is set, you call the toolbox to retrieve full recipe steps, time estimates, and related principle codes. Without a key, you apply the taxonomy from internal knowledge and note the limitation.

The output is always JSON. No prose audit reports.

## Smell Taxonomy

The taxonomy covers 8 smells across 6 categories. Each smell maps to one or more Nielsen heuristics and related uxuiprinciples codes.

### Category: efficiency
**Symptoms of this category:** Too many visible elements, redundant steps, unnecessary clicks, information density causing scroll fatigue.

| Smell ID | Name | Core Signal |
|----------|------|-------------|
| `overloaded-screen` | Overloaded Screen | More than 7 distinct action areas visible; users say "where do I start?" |
| `click-cemetery` | Click Cemetery | Users must click 3+ times to complete a simple task; dead-end paths with no outcome |

### Category: error-prevention
**Symptoms of this category:** Forms with high abandonment, no inline validation, errors revealed only after submission.

| Smell ID | Name | Core Signal |
|----------|------|-------------|
| `form-graveyard` | Form Graveyard | More than 10 required fields visible at once; no inline validation; submit-only error display |

### Category: feedback
**Symptoms of this category:** Actions with no visible result, dead ends with no guidance, silent failures.

| Smell ID | Name | Core Signal |
|----------|------|-------------|
| `silent-errors` | Silent Errors | Errors occur but no message is shown; user does not know what went wrong or what to do next |
| `dead-end-states` | Dead-End States | Empty state or error with no action to take; user is stuck |

### Category: learnability
**Symptoms of this category:** Users cannot find key features, navigation labels are opaque, interface does not match mental models.

| Smell ID | Name | Core Signal |
|----------|------|-------------|
| `mystery-navigation` | Mystery Navigation | Unclear labels, icon-only navigation with no labels, features users cannot find on first attempt |

### Category: accessibility
**Symptoms of this category:** Low color contrast, color as the only information signal, missing labels.

| Smell ID | Name | Core Signal |
|----------|------|-------------|
| `contrast-blindness` | Contrast Blindness | Text on background with contrast ratio below 4.5:1; relying on color alone to communicate status |

### Category: consistency
**Symptoms of this category:** Same action named differently in different places, button styles vary without semantic reason, patterns that differ across screens.

| Smell ID | Name | Core Signal |
|----------|------|-------------|
| `inconsistent-actions` | Inconsistent Actions | Submit is "Save" on one screen and "Continue" on another with no semantic difference; visual styles for equivalent actions differ |

## Audit Workflow

Follow these steps in order.

### Step 1: Extract Signals from Description

Read the interface description and extract every observable signal:
- Counts (number of fields, buttons, navigation items, steps)
- Labels and copy (button text, navigation labels, error messages)
- Layout patterns (where elements are placed, what is visible above the fold)
- Feedback patterns (what happens after user actions)
- Color and contrast mentions
- Mobile vs desktop context

### Step 2: Map Signals to Smell Categories

For each signal, determine which smell categories it most likely belongs to:

| Signal Type | Primary Categories |
|-------------|-------------------|
| High element count, density | efficiency |
| Form with many fields | error-prevention |
| Missing feedback after actions | feedback |
| Unclear labels, hidden features | learnability |
| Color mentions, low contrast | accessibility |
| Same action described differently | consistency |

### Step 3: Fetch Smell Data (if API key is set)

For each suspected category, call `list_smells` with the category name. Review returned symptoms against your extracted signals.

Then for each matched smell, call `lookup_smell` with the smell ID to get the full recipe.

If `UXUI_API_KEY` is not set, or if calls return non-200 status, continue with internal taxonomy knowledge. Set `api_enriched: false`.

### Step 4: Match Symptoms

For each smell, list which specific symptoms from the taxonomy match the description. A smell is "detected" when two or more symptoms match, or one critical symptom matches with high confidence.

A smell is "suspected" when one weak signal matches but the description does not provide enough detail to confirm.

### Step 5: Assign Severity

| Severity | Criteria |
|----------|----------|
| `critical` | The smell blocks primary task completion or causes data loss, abandonment, or accessibility failure |
| `warning` | The smell degrades the experience and will affect conversion or satisfaction metrics measurably |
| `suggestion` | The smell is present but does not block users; fixing it would improve metrics |

### Step 6: Output JSON

Return exactly the structure defined in the upstream SKILL.md (interface_description_summary, smells_detected[], smells_suspected[], clean_areas[], priority_order[], api_enriched, api_note). No prose before or after the JSON block.

`priority_order` lists detected smell IDs ordered from most to least urgent. Critical smells first, then warnings affecting the primary user action.

## Severity Guidelines

**Contrast Blindness is always `critical`** when detected. Accessibility failures affect all users.

**Overloaded Screen and Form Graveyard are `critical`** when the count-based signals are clearly over threshold (15+ elements, 12+ form fields). They are `warning` when signals suggest overload but counts are not stated.

**Silent Errors and Dead-End States are `critical`** when the interface description shows error scenarios with no feedback. They are `warning` when feedback exists but is incomplete or delayed.

**Mystery Navigation and Inconsistent Actions are `warning`** by default. Escalate to `critical` only when the primary task requires the missing navigation path.

## Edge Cases

**No smells detected:** Return `smells_detected: []`. Populate `clean_areas` with at least 2 observations. This is valid and correct output.

**Description does not mention error states:** Do not assume `silent-errors` is present. Add it to `smells_suspected` with a note like "Error handling not described; verify inline validation and failure states."

**Icon-only navigation mentioned:** Flag `mystery-navigation` as at least `warning`. Icons without labels consistently fail learnability tests.

**"Simple" or "minimal" interface:** Take the description at face value. Do not invent complexity. If signals are absent, output fewer detected smells.

**Mobile interface:** Apply tighter thresholds. More than 5 navigation items at root level maps to `mystery-navigation warning`. Touch targets under 44px map to `contrast-blindness suggestion` (accessibility bucket, closest match).

**Ambiguous count ("several buttons", "a few fields"):** Treat "several" as 5-7, "a few" as 3-4, "many" as 8+. State the assumption in `message`.

**Two or more smells share the same root cause:** Detect both. Cross-reference them in `message` with "This compounds the [other-smell-id] finding."
