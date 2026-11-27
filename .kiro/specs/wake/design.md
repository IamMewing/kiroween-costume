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

## Extended Mechanics: Supernatural Escalation

**Note:** This section extends the core design with supernatural escalation mechanics. All preceding sections remain unchanged and fully valid.

---

### Grave State (Visual Reskin of Abandoned Tier)

**Trigger:** Task tier === `"abandoned"` (46+ days unresolved)

**Visual Treatment:**
- Render tombstone marker inline with task row
- Marker appears left of task title or as row decoration
- Internal state name: `graveState` (to avoid collision with "Lay to Rest" action)
- Player-facing: shown as tombstone icon

**Spawned Element:**
- One Lost Soul ghost per task in graveState (see Lost Soul Ghosts section)

**Implementation:**
```typescript
function isGraveState(task: Task): boolean {
  return calculateTier(task) === 'abandoned';
}
```

---

### Poltergeist Bulb Behavior (HAUNTED Mood)

**Trigger:** Mood enters HAUNTED (unrest 71-100)

**Visual Treatment:**
- Dim hanging bulb (reduce opacity or brightness)
- Add irregular flicker animation (not a fixed loop)
- Use noise-based timing for flicker intervals

**CSS Approach:**
```css
.bulb.haunted {
  opacity: 0.4;
  animation: flickerIrregular 3s infinite;
}

@keyframes flickerIrregular {
  0%, 100% { opacity: 0.4; }
  10% { opacity: 0.6; }
  15% { opacity: 0.3; }
  /* etc - vary intervals */
}
```

**Reuses existing HAUNTED threshold—no new backend logic.**

---

### Ambient Ghosts (UNEASY Mood Signal)

**Trigger:** Mood is UNEASY (unrest 31-70)

**Behavior:**
- Spawn 2-4 translucent ghost sprites
- Drift slowly left-to-right across entire screen
- Staggered vertical positions and start times
- Non-interactive, decorative layer
- Unrelated to any specific task

**Visual Design:**
- Translucent white/gray sprites
- Simple wispy shape (not detailed)
- Soft glow or blur
- Distinct from Lost Soul ghosts (no eyes, larger, more abstract)

**Implementation:**
```typescript
function spawnAmbientGhosts(count: number) {
  const ghosts = [];
  for (let i = 0; i < count; i++) {
    ghosts.push({
      id: `ambient-${i}`,
      startX: -100, // off-screen left
      y: Math.random() * window.innerHeight,
      delay: i * 2000, // stagger by 2s
      duration: 20000 + Math.random() * 10000, // 20-30s
    });
  }
  return ghosts;
}
```

**CSS Animation:**
```css
.ambient-ghost {
  position: fixed;
  width: 60px;
  height: 80px;
  opacity: 0.3;
  animation: driftAcross 25s linear;
}

@keyframes driftAcross {
  from { transform: translateX(-100px); }
  to { transform: translateX(calc(100vw + 100px)); }
}
```

---

### Lost Soul Ghosts (Per-Task, Grave State)

**Trigger:** One spawned per task in graveState

**Anchoring:** Positioned relative to parent task row

**Motion:**
- Slow, loose oval orbit around tombstone marker
- 4-8 second loop duration
- Gentle sine-wave vertical bob layered on orbit
- Non-reactive, no interaction

**Visual Design:**
- Plain rounded white sprite
- Two small dot eyes
- Soft glow (box-shadow or filter)
- Small size (~40px)
- Melancholic, not menacing

**Implementation:**
```typescript
interface LostSoul {
  taskId: string;
  orbitRadius: number; // 30-50px
  orbitDuration: number; // 4000-8000ms
  bobAmplitude: number; // 5-10px
}

function calculateLostSoulPosition(soul: LostSoul, time: number) {
  const orbitAngle = (time / soul.orbitDuration) * Math.PI * 2;
  const bobOffset = Math.sin(time / 1000) * soul.bobAmplitude;
  
  return {
    x: Math.cos(orbitAngle) * soul.orbitRadius,
    y: Math.sin(orbitAngle) * soul.orbitRadius + bobOffset,
  };
}
```

**Performance:**
- Use one reusable sprite component, instanced per graveState task
- CSS transforms for position (not layout thrashing)
- RequestAnimationFrame for smooth motion

---

### Entity Countdown System

#### Eligibility Logic

**Trigger Conditions:**
1. Mood is HAUNTED (unrest 71-100)
2. 70-80% of active tasks are in graveState

**Calculation:**
```typescript
function checkEntityEligibility(tasks: Task[]): boolean {
  const activeTasks = tasks.filter(t => t.status === 'active');
  const graveStateTasks = activeTasks.filter(t => isGraveState(t));
  
  const percentage = (graveStateTasks.length / activeTasks.length) * 100;
  
  return percentage >= 70 && percentage <= 80 && mood === 'HAUNTED';
}
```

**Tuning:** Percentage threshold (70-80%) is configurable.

#### Establishing Beat (One-Time)

**Trigger:** First time eligibility is met in a session

**Visual:**
- Hard cut: door opens partway
- Entity visible beyond door (silhouette or partial figure)
- Duration: Instantaneous (single frame or <200ms)
- Not a sustained cutscene

**Implementation:**
```typescript
function triggerEstablishingBeat() {
  // Show door-open overlay
  setShowDoorOverlay(true);
  
  // Hide after brief moment
  setTimeout(() => {
    setShowDoorOverlay(false);
    startEntityCountdown();
  }, 150);
}
```

#### Real-Time Countdown

**Start:** Immediately after establishing beat ends

**Behavior:**
- Visible countdown timer (MM:SS format)
- Ledger remains fully interactive
- Task completion adds 5-10 minutes (configurable)
- Countdown reaching zero triggers game-over

**Base Duration:** TBD (needs definition—assumption placeholder)

**Implementation:**
```typescript
interface CountdownState {
  startTime: number;
  baseSeconds: number;
  bonusSeconds: number;
}

function calculateTimeRemaining(state: CountdownState): number {
  const elapsed = (Date.now() - state.startTime) / 1000;
  const total = state.baseSeconds + state.bonusSeconds;
  return Math.max(0, total - elapsed);
}

function onTaskCompleteDuringCountdown() {
  setBonusSeconds(prev => prev + (60 * 7)); // Add 7 minutes (example)
}
```

---

### Screen Shake / Dread Effect

**Trigger:** Starts when Entity countdown begins

**Amplitude Behavior:**
- Starts near-zero
- Continuous function of time remaining
- **Bidirectional:** Escalates as time decreases, eases back when time is added
- Not monotonic—responds to player actions

**Implementation:**
```typescript
function calculateShakeAmplitude(timeRemaining: number, maxTime: number): number {
  const urgency = 1 - (timeRemaining / maxTime);
  return urgency * 10; // 0-10px shake range
}

// Apply as CSS transform
style={{
  transform: `translate(${shake.x}px, ${shake.y}px)`,
}}
```

**Layer Structure:**
```tsx
<div className="app-shake-wrapper" style={{ transform: shakeTransform }}>
  <div className="ledger">
    {/* Fully interactive ledger */}
  </div>
</div>
```

**Accessibility (prefers-reduced-motion):**

Replace shake with:
- Vignette tightening (radial-gradient size reduction)
- Desaturation (filter: grayscale())
- Pulsing border glow (box-shadow animation)

**Snap transitions, not ease:**
```css
@media (prefers-reduced-motion: reduce) {
  .dread-effect {
    transition: none; /* Snap immediately */
  }
}
```

---

### Audio Escalation

#### Footsteps/Banging (Unrest → HAUNTED)

**Trigger:** Independent of countdown, escalates as unrest climbs toward HAUNTED

**Audio:**
- Layered footsteps or banging sounds
- Volume increases with unrest
- Irregular timing (not a strict beat)

#### Heartbeat Loop (During Countdown)

**Trigger:** Entity countdown active

**Audio:**
- Stacked on top of footsteps/banging
- Tempo increases as time decreases
- Volume scales with urgency

**Implementation:**
```typescript
function updateHeartbeatTempo(timeRemaining: number, maxTime: number) {
  const urgency = 1 - (timeRemaining / maxTime);
  const bpm = 60 + (urgency * 60); // 60-120 BPM
  audioSystem.setHeartbeatRate(bpm);
}
```

---

### Resurrection Points System

**Purpose:** Visible score/feedback signal (not spendable currency in v1)

**Award Conditions:**
1. Base points: Every task completion (always)
2. Bonus points: Task completion during active countdown (larger bonus)

**Display:**
- Always visible in HUD
- Updates immediately on task completion
- Persists across sessions (localStorage)

**Implementation:**
```typescript
interface ScoreState {
  totalPoints: number;
  basePointsPerTask: number; // e.g., 100
  countdownBonusMultiplier: number; // e.g., 2x
}

function awardPoints(isCountdownActive: boolean) {
  const base = scoreState.basePointsPerTask;
  const bonus = isCountdownActive ? base * scoreState.countdownBonusMultiplier : 0;
  setTotalPoints(prev => prev + base + bonus);
}
```

**Visual Feedback:**
- Animate score number on update
- Brief highlight or glow on point award

---

### Companion Speech: Extended Ladder

**Original Lines (Requirements 18, 31):**
- Ambient ghosts visible: "Look at the window."
- Task → abandoned: "You said tomorrow." / "Nobody touched it." / "You have been here before."
- Mood changes: (existing lines)

**New Lines (Requirement 39):**
- Bulb dims (HAUNTED): "The poltergeist is getting angry."
- Countdown starts: "Complete the task — or it kills you."
- Task completed during countdown: Short encouragement (e.g., "You bought time." / "It's still watching.")
- Countdown reaches zero: Death line (e.g., "It was always going to happen." / "The record closes.")

**Voice:** Maintain clinical, flat, declarative tone. 3-8 words. No emotion.

**Implementation:**
```typescript
interface CompanionLine {
  trigger: 'ambientGhosts' | 'bulbDim' | 'countdownStart' | 'taskDuringCountdown' | 'death';
  line: string;
  cooldown?: number; // ms before can trigger again
}

const COMPANION_LINES: CompanionLine[] = [
  { trigger: 'ambientGhosts', line: 'Look at the window.' },
  { trigger: 'bulbDim', line: 'The poltergeist is getting angry.' },
  { trigger: 'countdownStart', line: 'Complete the task — or it kills you.' },
  { trigger: 'taskDuringCountdown', line: 'You bought time.' },
  { trigger: 'death', line: 'The record closes.' },
];
```

---

### Game Over State

**Trigger:** Entity countdown reaches zero

**Flow:**
1. Companion delivers death line
2. Display Game Over screen overlay
3. Present restart option
4. Preserve localStorage data (no auto-reset)

**Design Assumption (Flagged):**
- Dedicated Game Over screen (less destructive mid-demo)
- Alternative: Full ledger reset

**Screen Elements:**
- Final score (resurrection points)
- Death line from Companion
- Restart button
- (Optional) Time survived, tasks completed stats

**Implementation:**
```tsx
<div className="game-over-overlay">
  <div className="game-over-content">
    <p className="companion-line">{deathLine}</p>
    <h2>RECORD CLOSED</h2>
    <p>Resurrection Points: {score}</p>
    <button onClick={handleRestart}>Return to Record</button>
  </div>
</div>
```

**Restart Behavior:**
- Clear countdown state
- Reset Entity eligibility
- Keep tasks and score (user decides if they want to clear localStorage manually)

---

### Component Architecture Updates

**New Components:**
- `Tombstone.tsx` - Grave state marker
- `LostSoulGhost.tsx` - Per-task orbiting ghost
- `AmbientGhost.tsx` - UNEASY drifting ghost
- `EntityCountdown.tsx` - Timer display
- `ShakeWrapper.tsx` - Screen shake layer
- `ResurrectionScore.tsx` - Points HUD
- `GameOverScreen.tsx` - Game over overlay
- `AudioSystem.ts` - Sound effect manager

**Extended Components:**
- `TaskRow.tsx` - Add tombstone marker for graveState
- `Bulb.tsx` (or inline) - Add flicker animation for HAUNTED
- `Companion.tsx` - Extended speech line system

---

### State Management Extensions

```typescript
interface ExtendedAppState {
  // ... existing state
  graveStateTasks: Task[];
  ambientGhostsVisible: boolean;
  entityCountdownActive: boolean;
  countdownTimeRemaining: number;
  resurrectionPoints: number;
  gameOverActive: boolean;
}
```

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
- **Audio:** Web Audio API or HTML5 Audio for sound effects (footsteps, heartbeat)

### Performance Strategy

**Critical:** Keep the main app in performant flat CSS/DOM.

**WebGL scope:** Only the Presence component uses React Three Fiber.

**Ghost Rendering:**
- Lost Soul ghosts: CSS transforms + requestAnimationFrame (not heavy 3D renders)
- Ambient ghosts: Simple CSS animations
- Both use lightweight sprite approach, not complex geometry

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

