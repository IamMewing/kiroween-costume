# Wake Aesthetic and Mechanical Steering

This document preserves core design rules for Wake to prevent drift in later prompts and agent hooks.

---

## Project Identity

**Name:** Wake (working title—single find-replace if changed)

**Category:** Kiroween 2026 Costume Contest

**Aesthetic:** Premium, cold, quietly wrong—an institutional record that watches you back

**Medium:** Single-page web app

---

## Non-Negotiable Mechanical Rules

### Task Data Model

```typescript
Task: {
  id: string
  title: string
  createdAt: number  // Unix timestamp
  status: "active" | "completed" | "laid_to_rest"
  lastTouchedAt: number  // Unix timestamp
}
```

### Task Tiers (Active Tasks Only)

- **fresh:** 0–7 days since `createdAt`
- **lingering:** 8–20 days
- **old:** 21–45 days
- **abandoned:** 46+ days

### Unrest Contributions

| Tier      | Contribution |
|-----------|--------------|
| fresh     | 5            |
| lingering | 12           |
| old       | 22           |
| abandoned | 35           |

**Formula:** `unrest = clamp(sum of active task contributions, 0, 100)`

**Recomputation:** Immediate after any task status change. No page reload.

### Mood Ranges

- **CALM:** 0–30 unrest
- **UNEASY:** 31–70 unrest
- **HAUNTED:** 71–100 unrest

### State Label Lookup Table

|            | fresh     | lingering  | old            | abandoned      |
|------------|-----------|------------|----------------|----------------|
| **CALM**   | PATIENT   | STIRRING   | STIRRING       | WATCHING       |
| **UNEASY** | WAITING   | STIRRING   | RESTLESS       | AT THE DOOR    |
| **HAUNTED**| AWAKE     | RESTLESS   | AT THE DOOR    | IN THE ROOM    |

**Never deviate from this table.**

---

## Visual System Tokens

### Typography

- **Display / Wordmark only:** Bodoni Moda
- **Everything else:** IBM Plex Mono

Do not introduce additional fonts.

### Color Tokens

**CALM:**
```
Background: #07070A
Text:       #D8D2C6
Accent:     #C9A86A
```

**HAUNTED:**
```
Background: #040405
Text:       #C9C2B5
Accent:     #A33128
```

**UNEASY:** Linear interpolation between CALM and HAUNTED based on unrest position within 31–70.

### Chromatic Aberration Colors

- Red: `#A33128`
- Cyan: `#4E8EA8`

Use these ONLY for wordmark text-shadow aberration effect.

---

## Visual Effects (CSS/SVG Only)

**No raster image assets.**

Required effects:
1. `feTurbulence` film grain (mix-blend overlay, ~0.2–0.3 opacity)
2. `repeating-linear-gradient` scanlines
3. Radial vignette (intensity scales with unrest)
4. Chromatic aberration on wordmark (offset scales with unrest)

Ledger degradation toward bottom:
- Increase `letter-spacing`
- Selective glyph blockout

**Never use contrast reduction for degradation.**

---

## Copy Voice

All in-app text must be:
- Spare
- Clinical
- Present-tense
- Institutional record-keeping language
- No warmth, humor, or apology
- No conversational tone

**Examples:**

✅ Correct:
- "Task entered into record."
- "OPENING THE RECORD…"
- "You said tomorrow."
- "Nobody touched it."

❌ Wrong:
- "Great! We've added your task."
- "Oops! Something went wrong."
- "Let's get started!"

---

## The Presence: Design Constraints

### What It Is NOT

- NOT a mascot
- NOT friendly
- NOT cartoon-like
- NOT rounded or cute
- NOT personality-forward
- NOT Pixar-style animated
- NOT bouncy or spring-based in idle motion

### What It IS

- Unresolved blurred figure
- Soft volumetric blur/fog material
- No hard edges
- Two dark eye-hollows (not expressive eyes)
- Slow, heavy motion
- Layered low-frequency noise for drift
- Feels wrong, not mechanical

### Rendering Approach

- **WebGL component:** React Three Fiber / Three.js
- **Isolated canvas:** Small, separate from flat CSS UI
- **Deliberately different:** Reads as not belonging in the same plane

### Gaze Tracking

- Eye-hollows orient toward cursor
- Slow spring/lerp (heavy, NOT snappy)
- Rotation clamped (never fully faces camera)

### Mischief Behaviors (Concrete, Not Vague)

1. **Tab Blur:** Moves to different position when user returns (no transition shown)
2. **Idle Gaze Drift:** After ~30s idle or in UNEASY+, gaze drifts to oldest task row
3. **Haunted Intrusion:** In HAUNTED only, single sharp focus frame <150ms, max once per 15 seconds

### Speech

- NOT a chatbot
- No input field
- Triggers: task → abandoned, mood changes tier
- One short line, clinical voice
- Fades near Presence (not in speech bubble)
- Reuse established lines: "You said tomorrow." / "Nobody touched it." / "You have been here before."

---

## The Switch

**Behavior:**
- Flipping it: light brightens, Presence recedes
- Effect decays back to true mood within seconds
- **Does NOT modify unrest**
- UI never admits it doesn't work

**Purpose:** False affordance reinforcing "quietly wrong" theme.

---

## Animation Rules

### Library

Framer Motion (or equivalent spring-based animation).

### Constraints

- No linear easing for UI transitions
- Every transition ≥400ms
- Mood shifts: 2–4 seconds
- All UI transitions: spring-animated (row entry/exit, switch, meter)

### Safety

- No transition <400ms per step
- HAUNTED intrusion: single soft appearance, NOT a strobe
- Intrusion limited to once per 15 seconds minimum

---

## Accessibility Floor

### Contrast

- Task names and state labels: ≥4.5:1 contrast in ALL moods and tiers
- Degradation uses letter-spacing and glyph blockout, NOT contrast reduction

### Animation

- No animation faster than ~400ms
- HAUNTED intrusion: <150ms, max once per 15s
- Respect `prefers-reduced-motion` where applicable

**These are non-negotiable.**

---

## Tech Stack Constraints

### Core

- React + TypeScript + Vite
- localStorage persistence (no backend)
- CSS custom properties for theming
- Framer Motion for UI animation
- React Three Fiber / Three.js for Presence ONLY

### Performance Rule

**Keep the main app in flat CSS/DOM.**

WebGL is scoped ONLY to the Presence component. The rest of the app must be fast and responsive without 3D rendering overhead.

---

## Single Page Experience

**No page navigation.** All interactions happen on one continuous surface:
- Task creation, completion, laying to rest
- Mood transitions
- Unrest changes
- Visual atmosphere updates

Everything updates synchronously in place.

---

## What "Premium" Means Here

1. Consistent spacing scale across all UI
2. Text aligned to baseline grid
3. No default browser affordances visible
4. Hover and focus states on all interactive elements
5. Loading states use in-universe language ("OPENING THE RECORD…")
6. Spring animations on all transitions
7. Typography and color tokens applied consistently

---

## Common Drift Patterns to Avoid

### ❌ Don't Do This

- Adding friendly language or emoji
- Making the Presence cute or expressive
- Using contrast reduction for ledger decay
- Introducing new fonts
- Adding page navigation or routes
- Making the switch actually work
- Letting the Presence become a chatbot
- Using linear easing for transitions
- Breaking the state label lookup table
- Adding unrest contributions that don't match the table

### ✅ Do This Instead

- Maintain clinical, institutional voice
- Keep the Presence unsettling and non-expressive
- Use letter-spacing and glyph blockout for decay
- Stick to Bodoni Moda and IBM Plex Mono
- Keep everything on one continuous page
- Let the switch fail silently
- Limit Presence speech to rare, triggered lines
- Use spring animations
- Follow the exact state label table
- Follow the exact unrest contribution values

---

## Reference: Established Lines for Presence Speech

Use these when appropriate. Write new ones in the same register if needed.

- "You said tomorrow."
- "Nobody touched it."
- "You have been here before."

**Register:** Short (3–6 words), flat, declarative, no punctuation emphasis, past tense or present perfect, implies observation without emotion.

---

## Development Sequence

1. Confirm specs (requirements.md, design.md)
2. Generate tasks.md
3. Build flat UI first (ledger, rows, switch)
4. Implement core systems (Task_Manager, Unrest_Calculator, Mood_Resolver)
5. Build Visual_System (CSS effects, theming, animation)
6. Build Presence component last (isolated WebGL)
7. Polish pass (spacing, typography, states)
8. Accessibility audit (contrast, animation safety)
9. Edge case testing

---

## Questions to Ask Before Deviating

1. Does this change the unrest formula or mood ranges?  
   → **If yes: don't do it without explicit approval.**

2. Does this change the state label lookup table?  
   → **If yes: don't do it without explicit approval.**

3. Does this make the Presence more friendly or expressive?  
   → **If yes: don't do it.**

4. Does this add conversational or warm language?  
   → **If yes: don't do it.**

5. Does this introduce page navigation?  
   → **If yes: don't do it.**

6. Does this use contrast reduction for accessibility-critical text?  
   → **If yes: don't do it.**

7. Does this break the 400ms minimum animation duration?  
   → **If yes: don't do it.**

8. Does this make the switch actually affect unrest?  
   → **If yes: don't do it.**

---

## End of Steering Document

When in doubt, refer back to requirements.md and design.md. If those documents conflict with this steering file, flag the conflict for resolution rather than choosing one arbitrarily.
