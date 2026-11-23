# Design Document: Wake

## Overview

Wake is a premium single-page task tracker with a "quietly wrong" aesthetic. It presents as an institutional record system that starts watching the user back. Tasks age through tiers, accumulating unrest that drives mood-based visual atmosphere and entity behavior—all within a continuous, non-navigating surface.

**Target:** Kiroween 2026 Costume Contest  
**Experience Goal:** Cold, clinical, premium—designed restraint that slowly reveals wrongness

---

## Data Model

### Task Entity

```typescript
interface Task {
  id: string;              // unique identifier
  title: string;           // 1–500 characters, non-whitespace
  createdAt: number;       // Unix timestamp
  status: "active" | "completed" | "laid_to_rest";
  lastTouchedAt: number;   // Unix timestamp
}
```

**Storage:** localStorage, no backend. Tasks persist between sessions.  
**Archive:** "Laid to rest" tasks move to a separate permanent collection.

---

## Core Mechanics

### Task Aging and Tier Classification

Active tasks are classified by age (days since `createdAt`):

| Tier       | Age Range (days) |
|------------|------------------|
| fresh      | 0–7              |
| lingering  | 8–20             |
| old        | 21–45            |
| abandoned  | 46+              |

**Rule:** Only `"active"` tasks are classified into tiers.

---

### Unrest Calculation

Unrest is an integer (0–100) computed live from active task tier contributions:

| Tier      | Contribution |
|-----------|--------------|
| fresh     | 5            |
| lingering | 12           |
| old       | 22           |
| abandoned | 35           |

**Formula:**
```
unrest = clamp(sum of all active task contributions, 0, 100)
```

**Recomputation:** Unrest recalculates immediately after any task status change (complete, lay to rest, create). No page reload required.

---

### Mood Determination

Mood is derived from the current unrest value:

| Mood     | Unrest Range |
|----------|--------------|
| CALM     | 0–30         |
| UNEASY   | 31–70        |
| HAUNTED  | 71–100       |

**Transition:** Mood changes trigger 2–4 second animations. The entire interface responds: colors interpolate, light dims, grain intensifies, the Presence grows.

---

### Task State Labels

Each task displays a state label determined by its tier and the current mood:

|            | fresh     | lingering  | old            | abandoned      |
|------------|-----------|------------|----------------|----------------|
| **CALM**   | PATIENT   | STIRRING   | STIRRING       | WATCHING       |
| **UNEASY** | WAITING   | STIRRING   | RESTLESS       | AT THE DOOR    |
| **HAUNTED**| AWAKE     | RESTLESS   | AT THE DOOR    | IN THE ROOM    |

**Voice:** Clinical, present-tense institutional record language—not conversational.

---

### User Actions

#### Complete
- Status → `"completed"`
- Task removed from ledger
- Visual feedback: bulb steadies/brightens (~1s animation)
- Unrest recomputes (task contribution removed)

#### Lay to Rest
- Status → `"laid_to_rest"`
- Task moved to permanent archive (not deleted)
- Dignified closure, different tone from ignored tasks
- Unrest recomputes immediately

---

## Visual System

### Typography

- **Display / Wordmark:** Bodoni Moda
- **All other text:** IBM Plex Mono

### Color Tokens

**CALM:**
- Background: `#07070A`
- Text: `#D8D2C6`
- Accent: `#C9A86A`

**HAUNTED:**
- Background: `#040405`
- Text: `#C9C2B5`
- Accent: `#A33128`

**UNEASY:** Interpolated between CALM and HAUNTED based on unrest position within the 31–70 range.

### Atmospheric Effects (CSS/SVG)

All effects are procedural—no raster image assets.

1. **Film Grain:** `feTurbulence` noise, mix-blend overlay, opacity ~0.2–0.3
2. **Scanlines:** `repeating-linear-gradient`
3. **Vignette:** Radial gradient, intensity scales with unrest
4. **Chromatic Aberration:** Wordmark text-shadow using:
   - Red: `#A33128`
   - Cyan: `#4E8EA8`
   - Offset scales with unrest

### Ledger Legibility Degradation

Rows toward the bottom of the ledger lose coherence via:
- Increasing `letter-spacing`
- Selective glyph blockout (specific characters replaced or obscured)

**Not used:** Contrast reduction. Task names and state labels must maintain ≥4.5:1 contrast ratio at all times.

---

## The Switch

**Appearance:** Visible light switch element in the UI.

**Behavior:**
- Flipping it triggers temporary relief: light brightens, Presence recedes
- Effect lasts a few seconds, then decays back to the true mood-driven state
- **Critically:** The switch does NOT modify unrest
- The UI never admits the switch doesn't work—user must notice

**Purpose:** Reinforces the "quietly wrong" theme through false affordance.

---

## The Presence

### Design Principles

**NOT a mascot.** The Presence must avoid:
- Cartoon proportions
- Friendly eyes or face
- Personality-forward design
- Pixar-style animation

**IS:** The unresolved blurred figure from the calm/haunted mood boards, made interactive.

---

### Technical Rendering

**Implementation:** Isolated component on a small WebGL canvas using React Three Fiber / Three.js.

**Why WebGL:** Deliberately different rendering technique from the flat CSS-built ledger UI. Reads as something that doesn't belong in the same plane as the interface around it.

**Material:**
- Soft volumetric blur or fog effect
- No hard edges
- No readable face beyond two dark eye-hollows

---

### Behavior: Idle Motion

**Approach:** Slow, non-repeating drift using layered low-frequency noise on position and rotation.

**Feel:** Barely moving, not "animated" in the bouncy sense. Heavy, like it's turning more slowly than it should be able to.

**Avoid:** Spring-based or bouncy loop animations.

---

### Behavior: Gaze Tracking

**Mechanism:**
- Two eye-hollows orient toward cursor position
- Angle computed and smoothed with slow spring/lerp
- Critically under-damped animation is wrong—want heavy, slow response
- Rotation range clamped so it never fully faces the camera

---

### Behavior: Mischief (Concrete Triggers)

#### 1. Tab Blur/Return
- When tab loses focus: record current Presence position
- When tab regains focus: Presence is in a different position
- No transition shown—it moved while you weren't looking

#### 2. Idle Gaze Drift
- **Trigger:** ~30 seconds of no user interaction, OR mood is UNEASY or worse
- **Behavior:** Gaze drifts off cursor, lingers on the row with the oldest unresolved task
- Returns to cursor tracking after a moment
- Not active in CALM mood

#### 3. Haunted Intrusion
- **Trigger:** Mood is HAUNTED
- **Behavior:** Occasionally, a single frame where the Presence is fully in focus
- **Duration:** <150ms
- **Safety:** Must not repeat more than once per 15 seconds
- **Tone:** Subtle enough to make the user doubt what they saw—not a jump-scare flash

---

### Behavior: Speech

**NOT a chatbot.** No input field, no back-and-forth conversation.

**Trigger Conditions:**
- Task transitions to "abandoned" tier
- Mood changes tier (e.g., CALM → UNEASY)

**Delivery:**
- One short line, clinical voice
- Fades in/out near the Presence (not in a speech bubble)
- Uses established lines or writes new ones in the same register

**Example Lines:**
- "You said tomorrow."
- "Nobody touched it."
- "You have been here before."

**Voice Register:** Short, flat, declarative. Never cute, never apologetic.

---

## Animation and Interaction Polish

### Animation System

**Library:** Framer Motion (or equivalent spring-based animation)

**Rules:**
- No linear easing for UI transitions
- Every transition ≥400ms
- Mood shifts: 2–4 seconds
- Row entry/exit, switch flick, meter movement: all spring-animated

### Interactive Elements

**All buttons, switches, and interactive areas must have:**
- Hover states
- Focus states
- Styled in the same restrained visual language
- No default browser affordances

### Loading State

**In-universe language:** "OPENING THE RECORD…" (not a generic spinner)

All status messages use institutional, clinical language.

---

## Layout and Spacing

**Spacing System:** Consistent scale applied across all UI elements  
**Baseline Grid:** Text aligns to a baseline grid for premium typographic feel  
**Single Page:** All interactions happen on one continuous surface—no page navigation

---

## Accessibility Requirements

### Contrast
- Task names and state labels: ≥4.5:1 contrast in all moods and tiers
- Decay effects use letter-spacing and glyph blockout, NOT contrast reduction

### Animation Safety
- No transition faster than ~400ms per step
- HAUNTED intrusion frame: single soft appearance, not a strobe
- Intrusion frame limited to once per 15 seconds minimum
- All motion respects `prefers-reduced-motion` where applicable

---

## Technical Architecture

### Stack
- **Framework:** React + TypeScript
- **Build Tool:** Vite
- **State Management:** React hooks + context (no external state library required)
- **Styling:** CSS custom properties for mood theming
- **Animation:** Framer Motion for UI, Three.js for Presence
- **3D Rendering:** React Three Fiber (scoped ONLY to Presence component)
- **Storage:** localStorage (no backend)

### Performance Strategy

**Critical:** Keep the main app in performant flat CSS/DOM.

**WebGL scope:** Only the Presence component uses React Three Fiber. This keeps:
1. The rest of the app fast and responsive
2. The Presence's different rendering technique feeling deliberate, not like a performance liability

---

## Copy Voice

All text in the application uses spare, clinical, present-tense record-keeping language:

- Declarative statements
- Institutional phrasing
- No warmth or apology
- No conversational tone
- No humor or cuteness

**Example:**
- ✅ "Task entered into record."
- ❌ "Great! We've added your task."

---

## Implementation Notes

### State Flow

```
User Action → Task State Change → Unrest Recalculation → Mood Update → Visual System Update
```

All updates happen synchronously on the same page. Animations run continuously without breaking the surface.

### Mood Interpolation (UNEASY)

When mood is UNEASY (unrest 31–70), colors interpolate linearly:

```
progress = (unrest - 31) / (70 - 31)
color = lerp(CALM_color, HAUNTED_color, progress)
```

Apply to background, text, and accent colors.

### Task Tier Calculation

```typescript
function calculateTier(task: Task): TaskTier | null {
  if (task.status !== "active") return null;
  
  const ageInDays = (Date.now() - task.createdAt) / (1000 * 60 * 60 * 24);
  
  if (ageInDays <= 7) return "fresh";
  if (ageInDays <= 20) return "lingering";
  if (ageInDays <= 45) return "old";
  return "abandoned";
}
```

### Unrest Calculation

```typescript
function calculateUnrest(tasks: Task[]): number {
  const contributions = {
    fresh: 5,
    lingering: 12,
    old: 22,
    abandoned: 35,
  };
  
  const sum = tasks
    .filter(t => t.status === "active")
    .reduce((acc, task) => {
      const tier = calculateTier(task);
      return tier ? acc + contributions[tier] : acc;
    }, 0);
  
  return Math.max(0, Math.min(100, sum));
}
```

### State Label Lookup

```typescript
const STATE_LABELS = {
  CALM: {
    fresh: "PATIENT",
    lingering: "STIRRING",
    old: "STIRRING",
    abandoned: "WATCHING",
  },
  UNEASY: {
    fresh: "WAITING",
    lingering: "STIRRING",
    old: "RESTLESS",
    abandoned: "AT THE DOOR",
  },
  HAUNTED: {
    fresh: "AWAKE",
    lingering: "RESTLESS",
    old: "AT THE DOOR",
    abandoned: "IN THE ROOM",
  },
};
```

---

## Development Process

1. **Specifications confirmed:** requirements.md and design.md reviewed and approved
2. **tasks.md generation:** Break design into concrete implementation tasks
3. **Component structure:** Build flat UI components first (ledger, task rows, switch)
4. **Core systems:** Implement Task_Manager, Unrest_Calculator, Mood_Resolver
5. **Visual system:** CSS effects, color theming, animation integration
6. **Presence component:** Isolated WebGL component, last major piece
7. **Polish pass:** Spacing, typography, hover states, loading states
8. **Accessibility audit:** Contrast verification, animation safety check
9. **Testing:** Edge cases, localStorage persistence, mood transitions

---

## Success Criteria

Wake is successful when:

1. **It reads as designed:** Premium typography, consistent spacing, no default browser affordances
2. **The atmosphere is present:** Mood shifts are visceral, unrest is felt, not just indicated
3. **The Presence is wrong:** Not friendly, not a mascot—subtly unsettling
4. **The mechanic is clear:** Users understand how tasks age and affect unrest
5. **The switch moment lands:** Users discover it doesn't work through interaction
6. **It's accessible:** Meets contrast and animation safety requirements
7. **It's performant:** Smooth on modern browsers, WebGL scoped appropriately

