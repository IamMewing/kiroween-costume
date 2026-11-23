# Wake Implementation Confirmation

This document summarizes the core systems for review before generating tasks.md and implementation code.

---

## 1. Data Model

### Task Interface

```typescript
interface Task {
  id: string;              // Unique identifier (UUID or similar)
  title: string;           // 1–500 characters, must contain non-whitespace
  createdAt: number;       // Unix timestamp (milliseconds)
  status: "active" | "completed" | "laid_to_rest";
  lastTouchedAt: number;   // Unix timestamp (milliseconds)
}
```

### Storage

- **Primary:** localStorage (key: `wake_tasks`)
- **Archive:** localStorage (key: `wake_archive`)
- **Format:** JSON serialization
- **Restoration:** On app load, deserialize from localStorage

### Collections

1. **Active Ledger:** All tasks with `status === "active"`
2. **Completed:** Tasks with `status === "completed"` (removed from ledger, not displayed)
3. **Archive:** Tasks with `status === "laid_to_rest"` (permanent separate collection)

---

## 2. Unrest Formula

### Task Tier Calculation

**Input:** `Task` with `status === "active"`  
**Output:** `"fresh" | "lingering" | "old" | "abandoned"`

```typescript
function calculateTier(task: Task): TaskTier | null {
  if (task.status !== "active") return null;
  
  const ageInMs = Date.now() - task.createdAt;
  const ageInDays = ageInMs / (1000 * 60 * 60 * 24);
  
  if (ageInDays <= 7) return "fresh";
  if (ageInDays <= 20) return "lingering";
  if (ageInDays <= 45) return "old";
  return "abandoned";  // 46+ days
}
```

### Tier Contribution Table

| Tier      | Unrest Contribution |
|-----------|---------------------|
| fresh     | 5                   |
| lingering | 12                  |
| old       | 22                  |
| abandoned | 35                  |

### Unrest Calculation

**Input:** Array of all tasks  
**Output:** Integer 0–100

```typescript
function calculateUnrest(tasks: Task[]): number {
  const contributions = {
    fresh: 5,
    lingering: 12,
    old: 22,
    abandoned: 35,
  };
  
  const sum = tasks
    .filter(task => task.status === "active")
    .reduce((acc, task) => {
      const tier = calculateTier(task);
      return tier ? acc + contributions[tier] : acc;
    }, 0);
  
  return Math.max(0, Math.min(100, sum));
}
```

**Triggers for Recomputation:**
- Task created
- Task completed
- Task laid to rest
- (Automatically every 24 hours to catch tier transitions)

---

## 3. Mood Determination

**Input:** Unrest value (0–100)  
**Output:** `"CALM" | "UNEASY" | "HAUNTED"`

```typescript
function calculateMood(unrest: number): Mood {
  if (unrest >= 0 && unrest <= 30) return "CALM";
  if (unrest >= 31 && unrest <= 70) return "UNEASY";
  return "HAUNTED";  // 71–100
}
```

### Mood Transition Behavior

When mood changes:
1. Trigger 2–4 second animated transition
2. Interpolate colors (background, text, accent)
3. Scale visual effects (grain, vignette, aberration)
4. Animate Presence (size, proximity, behavior changes)
5. No page navigation—continuous surface

---

## 4. State Label Lookup Table

**Input:** Task tier + Current mood  
**Output:** Display label string

```typescript
const STATE_LABELS: Record<Mood, Record<TaskTier, string>> = {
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

function getStateLabel(tier: TaskTier, mood: Mood): string {
  return STATE_LABELS[mood][tier];
}
```

**Rendering:** Display next to each task in the ledger, uppercase, monospace font.

---

## 5. Presence Rendering Approach

### Component Architecture

```
App (React + CSS)
├── Ledger (flat DOM)
├── TaskInput (flat DOM)
├── Switch (flat DOM)
└── PresenceCanvas (React Three Fiber) ← isolated WebGL component
```

### Technology

- **Library:** React Three Fiber + Three.js
- **Canvas:** Small, fixed or floating position in viewport
- **Rendering:** Separate from flat CSS UI (deliberately different visual plane)

### Material and Appearance

```typescript
// Multiple nested spheres with decreasing opacity for soft volumetric blur
// Mirrors the layered Gaussian-blur technique from 2D calm/haunted mockups
// No post-processing dependency, no shaders—pure geometry

const BLUR_LAYERS = [
  { size: 1.0, opacity: 0.8 },   // Core
  { size: 1.2, opacity: 0.5 },   // Inner falloff
  { size: 1.5, opacity: 0.3 },   // Mid falloff
  { size: 1.8, opacity: 0.15 },  // Outer falloff
  { size: 2.1, opacity: 0.05 },  // Outermost halo
];

<group ref={presenceRef}>
  {BLUR_LAYERS.map((layer, i) => (
    <mesh key={i}>
      <sphereGeometry args={[layer.size, 32, 32]} />
      <meshBasicMaterial
        color="#1a1a1a"
        transparent
        opacity={layer.opacity}
        depthWrite={false}  // Prevent z-fighting between layers
      />
    </mesh>
  ))}
  
  {/* Two eye-hollows: darker spheres, children of the presence group */}
  <mesh position={[-0.3, 0.2, 0.9]}>
    <sphereGeometry args={[0.15, 16, 16]} />
    <meshBasicMaterial color="#000000" />
  </mesh>
  <mesh position={[0.3, 0.2, 0.9]}>
    <sphereGeometry args={[0.15, 16, 16]} />
    <meshBasicMaterial color="#000000" />
  </mesh>
</group>
```

**Key Visual Rules:**
- Soft blur via layered spheres of increasing size and decreasing opacity
- No hard edges (outermost layer fades to near-transparent)
- No readable face features beyond two dark hollows
- Not friendly, rounded, or mascot-like
- Eye-hollows are children of the presence group for unified gaze rotation

### Animation Systems

#### 1. Idle Drift

```typescript
// Layered Perlin/Simplex noise on position and rotation
const time = clock.getElapsedTime();
const noiseX = noise(time * 0.1, 0) * driftAmount;
const noiseY = noise(0, time * 0.1) * driftAmount;
const noiseRotation = noise(time * 0.05, time * 0.05) * rotationAmount;

presence.position.x += noiseX;
presence.position.y += noiseY;
presence.rotation.y += noiseRotation;
```

**Feel:** Slow, non-repeating, heavy (not bouncy).

#### 2. Gaze Tracking (Eye-Hollows)

```typescript
// Eye-hollows are children of a dedicated eye group, which is itself a child of the presence group
// Body drift (presence group) and gaze tracking (eye group) are independent rotations

// In the Presence component:
const presenceRef = useRef<THREE.Group>(null);  // Body drift applied here
const eyesRef = useRef<THREE.Group>(null);      // Gaze tracking applied here

// Body drift animation (Requirement 13)
useFrame((state) => {
  if (!presenceRef.current) return;
  
  const time = state.clock.getElapsedTime();
  
  // Layered noise on position and rotation (body only)
  const noiseX = noise(time * 0.1, 0) * 0.3;
  const noiseY = noise(0, time * 0.1) * 0.3;
  const noiseRotation = noise(time * 0.05, time * 0.05) * 0.2;
  
  presenceRef.current.position.x += noiseX * 0.01;
  presenceRef.current.position.y += noiseY * 0.01;
  presenceRef.current.rotation.y += noiseRotation * 0.01;
});

// Gaze tracking animation (Requirement 14)
useFrame(() => {
  if (!eyesRef.current) return;
  
  // Compute angle to cursor (independent of body rotation)
  const targetAngle = Math.atan2(
    cursorY - eyesRef.current.position.y,
    cursorX - eyesRef.current.position.x
  );
  
  // Slow lerp for heavy feel
  const currentRotation = eyesRef.current.rotation.y;
  eyesRef.current.rotation.y = lerp(currentRotation, targetAngle, 0.02);
  
  // Clamp rotation range so eyes don't swivel unnaturally
  eyesRef.current.rotation.y = clamp(
    eyesRef.current.rotation.y,
    -Math.PI / 3,  // -60 degrees
    Math.PI / 3    // +60 degrees
  );
});
```

**Structure:**
```tsx
<group ref={presenceRef}>  ← body drift rotation applied here
  {/* Blur layer spheres (body) */}
  <mesh>{/* Core */}</mesh>
  <mesh>{/* Layer 1 */}</mesh>
  ...
  
  {/* Eye group: gaze tracking rotation applied here, independent of body */}
  <group ref={eyesRef} position={[0, 0, 0.9]}>
    <mesh position={[-0.3, 0.2, 0]}>  {/* Left eye */}
      <sphereGeometry args={[0.15, 16, 16]} />
      <meshBasicMaterial color="#000000" />
    </mesh>
    <mesh position={[0.3, 0.2, 0]}>   {/* Right eye */}
      <sphereGeometry args={[0.15, 16, 16]} />
      <meshBasicMaterial color="#000000" />
    </mesh>
  </group>
</group>
```

**Behavior:**
- **Body drift:** Presence group rotates via layered noise, slow and uncaring
- **Gaze tracking:** Eye sub-group rotates toward cursor, independent of body orientation
- **Result:** Body drifts on its own path; eyes swivel to track cursor regardless of body facing
- **Feel:** Heavy, slow gaze response. Eyes never snap instantly. Two motions run independently.

#### 3. Mischief: Tab Blur

```typescript
window.addEventListener('blur', () => {
  // Record current position
  lastPosition = presence.position.clone();
});

window.addEventListener('focus', () => {
  // Jump to new position (no tween)
  presence.position.set(
    randomInRange(minX, maxX),
    randomInRange(minY, maxY),
    presence.position.z
  );
});
```

**No animation on position change—instant jump.**

#### 4. Mischief: Idle Gaze Drift

```typescript
if (idleTime > 30000 && mood !== "CALM") {
  // Find oldest active task row position
  const oldestTaskPosition = getOldestTaskRowPosition();
  
  // Drift gaze toward that position over a few seconds
  gazeTarget = oldestTaskPosition;
  
  // After lingering, return to cursor tracking
  setTimeout(() => {
    gazeTarget = cursorPosition;
  }, 3000);
}
```

#### 5. Mischief: Haunted Intrusion

```typescript
if (mood === "HAUNTED" && canIntrude) {
  // Remove blur/fog for one frame
  material.opacity = 1.0;
  disableBlur();
  
  // After 100–150ms, restore
  setTimeout(() => {
    material.opacity = 0.6;
    enableBlur();
  }, 120);
  
  // Prevent repeat for 15+ seconds
  canIntrude = false;
  setTimeout(() => { canIntrude = true; }, 15000);
}
```

**Safety:** Single frame, <150ms, max once per 15 seconds.

### Speech System

**Not rendered in WebGL—rendered in DOM near Presence.**

```typescript
interface SpeechTrigger {
  condition: "tier_transition" | "mood_change";
  line: string;
}

const PRESENCE_LINES = [
  "You said tomorrow.",
  "Nobody touched it.",
  "You have been here before.",
  // Add more as needed in same register
];

function triggerSpeech(trigger: SpeechTrigger) {
  const line = selectLine(trigger);
  displaySpeechNearPresence(line);  // Fade in, hold 2–3s, fade out
}
```

**Voice:** Clinical, flat, declarative. 3–6 words. No emotion.

---

## 6. Visual System Implementation

### Color Interpolation (UNEASY Mood)

```typescript
function interpolateColor(
  colorA: string,  // CALM color
  colorB: string,  // HAUNTED color
  unrest: number   // 31–70 range
): string {
  const progress = (unrest - 31) / (70 - 31);
  
  // Convert hex to RGB, lerp, convert back
  const rgbA = hexToRgb(colorA);
  const rgbB = hexToRgb(colorB);
  
  const r = Math.round(lerp(rgbA.r, rgbB.r, progress));
  const g = Math.round(lerp(rgbA.g, rgbB.g, progress));
  const b = Math.round(lerp(rgbA.b, rgbB.b, progress));
  
  return rgbToHex(r, g, b);
}
```

Apply to CSS custom properties:
```css
:root {
  --bg-color: /* computed */;
  --text-color: /* computed */;
  --accent-color: /* computed */;
}
```

### Chromatic Aberration (Wordmark)

```css
.wordmark {
  font-family: 'Bodoni Moda', serif;
  text-shadow:
    calc(var(--aberration-offset) * 1px) 0 0 #A33128,
    calc(var(--aberration-offset) * -1px) 0 0 #4E8EA8;
}
```

`--aberration-offset` scales with unrest (0 at CALM, max at HAUNTED).

### Film Grain

```html
<svg style="position: absolute; width: 0; height: 0;">
  <filter id="grain">
    <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="4" />
    <feColorMatrix type="saturate" values="0" />
  </filter>
</svg>

<div class="grain-overlay" style="
  position: fixed;
  inset: 0;
  pointer-events: none;
  filter: url(#grain);
  mix-blend-mode: overlay;
  opacity: var(--grain-opacity);
"></div>
```

`--grain-opacity` scales with mood (0.2 at CALM, 0.3 at HAUNTED).

### Ledger Legibility Degradation

```tsx
<div
  className="task-row"
  style={{
    letterSpacing: `${baseSpacing + (rowIndex * degradationFactor)}em`,
  }}
>
  <span className="task-title">
    {applyGlyphBlockout(task.title, task.id, rowIndex)}
  </span>
</div>
```

```typescript
function applyGlyphBlockout(text: string, taskId: string, rowIndex: number): string {
  // Deterministic hash-based character selection
  // Blocked-out characters remain stable across re-renders
  const blockoutRate = rowIndex * 0.05;  // Increases toward bottom
  
  return text.split('').map((char, charIndex) => {
    // Hash seed combines taskId + rowIndex + charIndex for determinism
    const seed = hashString(`${taskId}-${rowIndex}-${charIndex}`);
    const threshold = (seed % 1000) / 1000;  // Normalize to 0–1
    
    return threshold < blockoutRate ? '█' : char;
  }).join('');
}

function hashString(str: string): number {
  // Simple deterministic hash function
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;  // Convert to 32-bit integer
  }
  return Math.abs(hash);
}
```

**Never reduce contrast of primary text.**

---

## 7. Animation Implementation (Framer Motion)

### Mood Transition

```tsx
<motion.div
  animate={{
    backgroundColor: moodColors[mood].bg,
    color: moodColors[mood].text,
  }}
  transition={{
    type: "spring",
    stiffness: 20,
    damping: 15,
    duration: 3,
  }}
>
  {/* App content */}
</motion.div>
```

### Task Row Entry/Exit

```tsx
<AnimatePresence>
  {tasks.map(task => (
    <motion.div
      key={task.id}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ type: "spring", stiffness: 80, damping: 20 }}
    >
      {/* Task content */}
    </motion.div>
  ))}
</AnimatePresence>
```

### Switch Flip

```tsx
<motion.div
  animate={{ rotate: isOn ? 180 : 0 }}
  transition={{ type: "spring", stiffness: 200, damping: 15 }}
>
  {/* Switch visual */}
</motion.div>
```

---

## 8. State Management Approach

### Context Structure

```typescript
interface AppState {
  tasks: Task[];
  archive: Task[];
  unrest: number;
  mood: Mood;
  switchActive: boolean;
}

const AppContext = React.createContext<{
  state: AppState;
  actions: {
    createTask: (title: string) => void;
    completeTask: (id: string) => void;
    layTaskToRest: (id: string) => void;
    flipSwitch: () => void;
  };
}>(/* ... */);
```

### Update Flow

1. User action (e.g., `completeTask(id)`)
2. Update `tasks` array (remove or modify)
3. Persist to localStorage
4. Recompute `unrest`
5. Recompute `mood` from new unrest
6. React triggers re-render with new state
7. Visual_System and Presence_Controller respond to new state

**All synchronous—no async state updates unless necessary.**

---

## 9. localStorage Schema

### Keys

- `wake_tasks`: Serialized array of active and completed tasks
- `wake_archive`: Serialized array of laid-to-rest tasks

### Format

```json
{
  "wake_tasks": [
    {
      "id": "uuid-1",
      "title": "Example task",
      "createdAt": 1704067200000,
      "status": "active",
      "lastTouchedAt": 1704067200000
    }
  ],
  "wake_archive": [
    {
      "id": "uuid-2",
      "title": "Archived task",
      "createdAt": 1703980800000,
      "status": "laid_to_rest",
      "lastTouchedAt": 1704153600000
    }
  ]
}
```

### Serialization Functions

```typescript
function saveTasks(tasks: Task[]): void {
  localStorage.setItem('wake_tasks', JSON.stringify(tasks));
}

function loadTasks(): Task[] {
  const data = localStorage.getItem('wake_tasks');
  return data ? JSON.parse(data) : [];
}

function saveArchive(archive: Task[]): void {
  localStorage.setItem('wake_archive', JSON.stringify(archive));
}

function loadArchive(): Task[] {
  const data = localStorage.getItem('wake_archive');
  return data ? JSON.parse(data) : [];
}
```

**Error Handling:** If JSON parsing fails, return empty array and log error.

---

## 10. Accessibility Implementation

### Contrast Verification

```typescript
// Run on build or in dev mode
function verifyContrast() {
  const textColor = getComputedStyle(document.documentElement)
    .getPropertyValue('--text-color');
  const bgColor = getComputedStyle(document.documentElement)
    .getPropertyValue('--bg-color');
  
  const ratio = calculateContrastRatio(textColor, bgColor);
  
  if (ratio < 4.5) {
    console.error(`Contrast ratio ${ratio} fails WCAG AA`);
  }
}
```

### Animation Safety

```typescript
// Check before triggering intrusion
const lastIntrusionTime = useRef(0);

function canTriggerIntrusion(): boolean {
  const now = Date.now();
  const elapsed = now - lastIntrusionTime.current;
  
  if (elapsed < 15000) {  // 15 seconds minimum
    return false;
  }
  
  lastIntrusionTime.current = now;
  return true;
}
```

### Reduced Motion

```css
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

Or handle in Framer Motion:
```typescript
const shouldReduceMotion = window.matchMedia(
  '(prefers-reduced-motion: reduce)'
).matches;

const transition = shouldReduceMotion
  ? { duration: 0.01 }
  : { type: "spring", stiffness: 80, damping: 20 };
```

---

## 11. Component Structure

```
src/
├── components/
│   ├── Ledger.tsx              // Task list display
│   ├── TaskRow.tsx             // Individual task row
│   ├── TaskInput.tsx           // New task creation
│   ├── Switch.tsx              // The light switch
│   ├── Presence.tsx            // WebGL Presence component
│   ├── SpeechBubble.tsx        // Presence speech display
│   └── LoadingScreen.tsx       // "OPENING THE RECORD…"
├── context/
│   └── AppContext.tsx          // Global state and actions
├── utils/
│   ├── calculations.ts         // Tier, unrest, mood calculations
│   ├── stateLabels.ts          // State label lookup
│   ├── storage.ts              // localStorage helpers
│   └── colors.ts               // Color interpolation
├── styles/
│   ├── global.css              // Base styles, tokens, effects
│   └── animations.css          // Framer Motion overrides if needed
├── App.tsx                     // Root component
└── main.tsx                    // Entry point
```

---

## 12. Build and Development

### Vite Configuration

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: './',  // For GitHub Pages or relative deployment
});
```

### TypeScript Configuration

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

### Dependencies

```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "@react-three/fiber": "^8.15.0",
    "@react-three/drei": "^9.92.0",
    "three": "^0.160.0",
    "framer-motion": "^10.16.0"
  },
  "devDependencies": {
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "@types/three": "^0.160.0",
    "@vitejs/plugin-react": "^4.2.0",
    "typescript": "^5.3.0",
    "vite": "^5.0.0"
  }
}
```

---

## Summary for Confirmation

Before proceeding to tasks.md and implementation:

### ✅ Data Model Confirmed
- Task structure: id, title, createdAt, status, lastTouchedAt
- localStorage persistence
- Three collections: ledger (active), completed, archive

### ✅ Unrest Formula Confirmed
- Tier calculation: fresh (0–7d), lingering (8–20d), old (21–45d), abandoned (46+d)
- Contributions: 5, 12, 22, 35
- Clamped to 0–100
- Recomputes on every task status change

### ✅ Mood System Confirmed
- CALM (0–30), UNEASY (31–70), HAUNTED (71–100)
- Triggers 2–4s animated transitions
- Interpolates colors in UNEASY range

### ✅ State Label Table Confirmed
- 12 labels across 3 moods × 4 tiers
- Table is fixed and non-negotiable

### ✅ Presence Rendering Confirmed
- React Three Fiber + Three.js, isolated component
- Soft volumetric blur, no hard edges, two dark hollows
- Idle drift (layered noise), gaze tracking (slow lerp), mischief behaviors (tab blur, idle drift, haunted intrusion)
- Speech: rare, triggered, clinical voice

### ✅ Visual System Confirmed
- Typography: Bodoni Moda (display), IBM Plex Mono (all else)
- Color tokens: CALM, HAUNTED, UNEASY interpolated
- Effects: feTurbulence grain, scanlines, vignette, chromatic aberration
- Ledger decay: letter-spacing + glyph blockout (never contrast reduction)

### ✅ Accessibility Confirmed
- ≥4.5:1 contrast for all primary text
- No animation <400ms
- Haunted intrusion: <150ms, max once per 15s

### ✅ Tech Stack Confirmed
- React + TypeScript + Vite
- Framer Motion for UI
- React Three Fiber for Presence only
- localStorage, no backend

---

## Ready for tasks.md?

If the above is approved, proceed to generate tasks.md breaking down implementation into concrete, ordered tasks.

If any system needs adjustment, flag it now before task generation.
