# Wake Implementation Tasks

This document breaks down the Wake implementation into discrete, ordered tasks. Each task can be executed and verified independently. Tasks are sequenced so foundational pieces come first.

**Status:** Tasks 1.1 through 5.6 have been completed. Tasks 6.1 through 10.4 represent the original specification (Requirements 1-27).

**Extended Mechanics:** Phase 11 onwards covers supernatural escalation (Requirements 28-40) added 2026-11-18. No tasks from Phases 1-10 are superseded—extended mechanics layer on top of existing implementation.

---

## Phase 1: Project Scaffold

### Task 1.1: Initialize Vite + React + TypeScript Project

**Requirements:** N/A (infrastructure)  
**Design Reference:** Section 12 (Build and Development)

**Description:**
- Initialize new Vite project with React and TypeScript template
- Configure `vite.config.ts` with base path for deployment
- Set up `tsconfig.json` with strict mode and ES2020 target
- Create basic project structure: `src/`, `src/components/`, `src/context/`, `src/utils/`, `src/styles/`

**Acceptance Criteria:**
- `npm run dev` starts development server without errors
- TypeScript compilation succeeds
- Project structure matches design document

**Verification:**
```bash
npm run dev
# Should open browser with default Vite + React page
```

---

### Task 1.2: Install and Configure Dependencies

**Requirements:** Req 19 (Typography), Req 20 (Animation Quality), Req 12 (Presence Appearance)  
**Design Reference:** Section 12 (Build and Development)

**Description:**
- Install runtime dependencies:
  - `framer-motion` (UI animation)
  - `@react-three/fiber` (WebGL component)
  - `@react-three/drei` (R3F helpers)
  - `three` (3D rendering)
- Install type definitions: `@types/three`
- Add Google Fonts link for 'Bodoni Moda' and 'IBM Plex Mono' to `index.html`

**Acceptance Criteria:**
- All dependencies install without conflicts
- TypeScript recognizes Three.js types
- Fonts load in browser (verify in DevTools Network tab)

**Verification:**
```bash
npm list framer-motion @react-three/fiber three
# Should show installed versions without errors
```

---

## Phase 2: Data Layer

### Task 2.1: Define Task Interface and Types

**Requirements:** Req 1 (Task Creation), Req 4 (Task Tier Classification)  
**Design Reference:** Section 1 (Data Model)

**Description:**
- Create `src/types/index.ts`
- Define `Task` interface with id, title, createdAt, status, lastTouchedAt
- Define `TaskStatus` type union: `"active" | "completed" | "laid_to_rest"`
- Define `TaskTier` type union: `"fresh" | "lingering" | "old" | "abandoned"`
- Define `Mood` type union: `"CALM" | "UNEASY" | "HAUNTED"`

**Acceptance Criteria:**
- Types export successfully
- TypeScript enforces type constraints

**Verification:**
```typescript
import { Task, TaskStatus, TaskTier, Mood } from './types';
// TypeScript should autocomplete and enforce types
```

---

### Task 2.2: Implement localStorage Persistence Functions

**Requirements:** Req 24 (Data Persistence), Req 25 (Parse and Print Task Data)  
**Design Reference:** Section 9 (localStorage Schema)

**Description:**
- Create `src/utils/storage.ts`
- Implement `saveTasks(tasks: Task[]): void` → writes to `wake_tasks` key
- Implement `loadTasks(): Task[]` → reads from `wake_tasks`, returns empty array on error
- Implement `saveArchive(archive: Task[]): void` → writes to `wake_archive` key
- Implement `loadArchive(): Task[]` → reads from `wake_archive`, returns empty array on error
- Add error handling for JSON parse failures
- Add pretty-print helper for debugging

**Acceptance Criteria:**
- Functions handle missing localStorage keys gracefully
- Invalid JSON returns empty array and logs error
- Round-trip test: save → load → compare produces identical data

**Verification:**
```typescript
import { saveTasks, loadTasks } from './utils/storage';

const testTasks = [{ id: '1', title: 'Test', createdAt: Date.now(), status: 'active', lastTouchedAt: Date.now() }];
saveTasks(testTasks);
const loaded = loadTasks();
console.assert(JSON.stringify(loaded) === JSON.stringify(testTasks));
```

---

## Phase 3: Core Calculation Logic

### Task 3.1: Implement Task Tier Classification

**Requirements:** Req 4 (Task Tier Classification)  
**Design Reference:** Section 2 (Unrest Formula - Task Tier Calculation)

**Description:**
- Create `src/utils/calculations.ts`
- Implement `calculateTier(task: Task): TaskTier | null`
- Return `null` if task status is not `"active"`
- Calculate days since `createdAt` using current timestamp
- Return tier based on age ranges: fresh (0-7d), lingering (8-20d), old (21-45d), abandoned (46+d)

**Acceptance Criteria:**
- Returns correct tier for tasks at boundary ages (0d, 7d, 8d, 20d, 21d, 45d, 46d)
- Returns `null` for completed or laid_to_rest tasks
- Pure function with no side effects

**Verification:**
```typescript
import { calculateTier } from './utils/calculations';

const now = Date.now();
const oneDayMs = 1000 * 60 * 60 * 24;

const freshTask = { id: '1', title: 'Fresh', createdAt: now - (3 * oneDayMs), status: 'active', lastTouchedAt: now };
console.assert(calculateTier(freshTask) === 'fresh');

const abandonedTask = { id: '2', title: 'Old', createdAt: now - (50 * oneDayMs), status: 'active', lastTouchedAt: now };
console.assert(calculateTier(abandonedTask) === 'abandoned');
```

---

### Task 3.2: Implement Unrest Calculation

**Requirements:** Req 5 (Unrest Calculation)  
**Design Reference:** Section 2 (Unrest Formula - Unrest Calculation)

**Description:**
- Add `calculateUnrest(tasks: Task[]): number` to `src/utils/calculations.ts`
- Define tier contribution constants: fresh=5, lingering=12, old=22, abandoned=35
- Filter for active tasks only
- Sum tier contributions using `calculateTier`
- Clamp result to 0-100 range

**Acceptance Criteria:**
- Returns 0 for empty task list
- Returns 0 for tasks with no active status
- Returns correct sum for mixed tiers
- Clamps values above 100 to 100
- Pure function with no side effects

**Verification:**
```typescript
import { calculateUnrest } from './utils/calculations';

const tasks = [
  { id: '1', title: 'T1', createdAt: Date.now() - (5 * 24 * 60 * 60 * 1000), status: 'active', lastTouchedAt: Date.now() },  // fresh: 5
  { id: '2', title: 'T2', createdAt: Date.now() - (15 * 24 * 60 * 60 * 1000), status: 'active', lastTouchedAt: Date.now() }, // lingering: 12
];
console.assert(calculateUnrest(tasks) === 17);  // 5 + 12
```

---

### Task 3.3: Implement Mood Resolver

**Requirements:** Req 6 (Mood Determination)  
**Design Reference:** Section 3 (Mood Determination)

**Description:**
- Add `calculateMood(unrest: number): Mood` to `src/utils/calculations.ts`
- Return `"CALM"` for unrest 0-30
- Return `"UNEASY"` for unrest 31-70
- Return `"HAUNTED"` for unrest 71-100

**Acceptance Criteria:**
- Returns correct mood for boundary values (0, 30, 31, 70, 71, 100)
- Pure function with no side effects

**Verification:**
```typescript
import { calculateMood } from './utils/calculations';

console.assert(calculateMood(0) === 'CALM');
console.assert(calculateMood(30) === 'CALM');
console.assert(calculateMood(31) === 'UNEASY');
console.assert(calculateMood(70) === 'UNEASY');
console.assert(calculateMood(71) === 'HAUNTED');
console.assert(calculateMood(100) === 'HAUNTED');
```

---

### Task 3.4: Implement State Label Lookup Table

**Requirements:** Req 7 (Task State Label Resolution)  
**Design Reference:** Section 4 (State Label Lookup Table)

**Description:**
- Create `src/utils/stateLabels.ts`
- Define `STATE_LABELS` constant as nested Record<Mood, Record<TaskTier, string>>
- Populate all 12 labels according to design table
- Implement `getStateLabel(tier: TaskTier, mood: Mood): string`

**Acceptance Criteria:**
- All 12 label combinations return correct values
- Function throws or returns error for invalid inputs (optional type safety)

**Verification:**
```typescript
import { getStateLabel } from './utils/stateLabels';

console.assert(getStateLabel('fresh', 'CALM') === 'PATIENT');
console.assert(getStateLabel('abandoned', 'HAUNTED') === 'IN THE ROOM');
console.assert(getStateLabel('old', 'UNEASY') === 'RESTLESS');
```

---

## Phase 4: App State and Context

### Task 4.1: Create AppContext with State and Actions

**Requirements:** Req 1 (Task Creation), Req 2 (Task Completion), Req 3 (Laying Tasks to Rest), Req 27 (Continuous Surface Updates)  
**Design Reference:** Section 8 (State Management Approach)

**Description:**
- Create `src/context/AppContext.tsx`
- Define `AppState` interface: tasks, archive, unrest, mood, switchActive
- Define `AppActions` interface: createTask, completeTask, layTaskToRest, flipSwitch
- Implement React context with useReducer or useState
- Wire up calculation functions (tier, unrest, mood) to run on state changes
- Persist to localStorage after every state mutation

**Acceptance Criteria:**
- Context provides state and actions to consumers
- Creating a task updates unrest and mood immediately
- Completing a task removes it from ledger and recomputes unrest
- Laying task to rest moves it to archive and recomputes unrest
- All mutations persist to localStorage

**Verification:**
```typescript
// In a test component:
const { state, actions } = useAppContext();
actions.createTask('Test task');
console.assert(state.tasks.length === 1);
console.assert(state.unrest > 0);
```

---

### Task 4.2: Implement Task Creation Logic

**Requirements:** Req 1 (Task Creation)  
**Design Reference:** Section 1 (Data Model)

**Description:**
- In `AppContext`, implement `createTask(title: string): void`
- Validate title: 1-500 characters, must contain non-whitespace
- Generate unique id (UUID or timestamp-based)
- Create task with status "active", current timestamp for createdAt and lastTouchedAt
- Add to tasks array
- Trigger unrest/mood recalculation
- Persist to localStorage

**Acceptance Criteria:**
- Rejects empty or whitespace-only titles
- Rejects titles over 500 characters
- Creates task with correct initial values
- Updates unrest and mood immediately

**Verification:**
```typescript
actions.createTask('Valid task');
console.assert(state.tasks.length === 1);

actions.createTask('   ');  // Should reject
console.assert(state.tasks.length === 1);  // No new task added
```

---

### Task 4.3: Implement Task Completion Logic

**Requirements:** Req 2 (Task Completion)  
**Design Reference:** Section 1 (Data Model - User Actions)

**Description:**
- In `AppContext`, implement `completeTask(id: string): void`
- Find task by id
- Change status to "completed"
- Remove from tasks array (completed tasks not displayed)
- Trigger unrest/mood recalculation
- Persist to localStorage
- (Note: Visual animation handled in later UI task)

**Acceptance Criteria:**
- Task status changes to "completed"
- Task removed from active tasks array
- Unrest decreases by task's tier contribution
- Mood updates if unrest crosses threshold

**Verification:**
```typescript
actions.createTask('Task to complete');
const taskId = state.tasks[0].id;
const initialUnrest = state.unrest;

actions.completeTask(taskId);
console.assert(state.tasks.length === 0);
console.assert(state.unrest < initialUnrest);
```

---

### Task 4.4: Implement Lay to Rest Logic

**Requirements:** Req 3 (Laying Tasks to Rest)  
**Design Reference:** Section 1 (Data Model - User Actions)

**Description:**
- In `AppContext`, implement `layTaskToRest(id: string): void`
- Find task by id
- Change status to "laid_to_rest"
- Remove from tasks array
- Add to archive array
- Trigger unrest/mood recalculation
- Persist both tasks and archive to localStorage

**Acceptance Criteria:**
- Task status changes to "laid_to_rest"
- Task removed from active tasks array
- Task added to archive array
- All task properties preserved (id, title, createdAt, lastTouchedAt)
- Unrest decreases by task's tier contribution

**Verification:**
```typescript
actions.createTask('Task to archive');
const taskId = state.tasks[0].id;

actions.layTaskToRest(taskId);
console.assert(state.tasks.length === 0);
console.assert(state.archive.length === 1);
console.assert(state.archive[0].status === 'laid_to_rest');
```

---

## Phase 5: Ledger UI

### Task 5.1: Create Basic Ledger Component

**Requirements:** Req 26 (Single Page Experience), Req 27 (Continuous Surface Updates)  
**Design Reference:** Section 11 (Component Structure)

**Description:**
- Create `src/components/Ledger.tsx`
- Render list of active tasks from AppContext
- Display task title and state label for each task
- Use IBM Plex Mono font (from global styles)
- No degradation effects yet (added in next task)

**Acceptance Criteria:**
- Ledger displays all active tasks
- Updates immediately when tasks added/removed
- Each task shows title and state label

**Verification:**
- Create multiple tasks via context
- Verify all appear in ledger
- Complete one task, verify it disappears immediately

---

### Task 5.2: Implement TaskRow Component with State Labels

**Requirements:** Req 7 (Task State Label Resolution)  
**Design Reference:** Section 4 (State Label Lookup Table)

**Description:**
- Create `src/components/TaskRow.tsx`
- Accept task, rowIndex, and mood as props
- Calculate tier using `calculateTier`
- Get state label using `getStateLabel(tier, mood)`
- Display task title and state label
- Apply monospace font and uppercase styling to state label

**Acceptance Criteria:**
- State label updates when mood changes
- State label reflects task tier (verify with tasks of different ages)
- Layout matches design (title left, label right or inline)

**Verification:**
- Create fresh task, verify "PATIENT" label in CALM mood
- Artificially set mood to HAUNTED, verify label changes to "AWAKE"

---

### Task 5.3: Add Interactive Buttons (Complete, Lay to Rest)

**Requirements:** Req 2 (Task Completion), Req 3 (Laying Tasks to Rest), Req 22 (Hover and Focus States)  
**Design Reference:** Section 1 (Data Model - User Actions)

**Description:**
- Add "Complete" and "Lay to Rest" buttons to TaskRow
- Wire buttons to context actions
- Add hover and focus states (styled restrained, not default browser)
- Use IBM Plex Mono font for button text

**Acceptance Criteria:**
- Clicking "Complete" removes task from ledger
- Clicking "Lay to Rest" moves task to archive
- Hover states visible and styled
- Focus states visible for keyboard navigation

**Verification:**
- Click "Complete" button, verify task disappears
- Click "Lay to Rest" button, verify task moves to archive
- Tab through buttons, verify focus styles

---

### Task 5.4: Implement Deterministic Glyph Blockout

**Requirements:** Req 10 (Ledger Legibility Degradation)  
**Design Reference:** Section 6 (Ledger Legibility Degradation - corrected)

**Description:**
- Create `src/utils/textEffects.ts`
- Implement `hashString(str: string): number` (simple deterministic hash)
- Implement `applyGlyphBlockout(text: string, taskId: string, rowIndex: number): string`
- Use hash of `taskId + rowIndex + charIndex` to determine which characters to block
- Blockout rate increases with rowIndex (e.g., `rowIndex * 0.05`)
- Replace blocked characters with '█' or similar

**Acceptance Criteria:**
- Same task at same row position always blocks same characters
- No flickering on re-renders
- Blockout rate increases toward bottom rows

**Verification:**
```typescript
import { applyGlyphBlockout } from './utils/textEffects';

const result1 = applyGlyphBlockout('Test text', 'task-1', 5);
const result2 = applyGlyphBlockout('Test text', 'task-1', 5);
console.assert(result1 === result2);  // Deterministic
```

---

### Task 5.5: Apply Letter-Spacing and Glyph Blockout to TaskRow

**Requirements:** Req 10 (Ledger Legibility Degradation)  
**Design Reference:** Section 6 (Ledger Legibility Degradation)

**Description:**
- In TaskRow component, calculate letter-spacing based on rowIndex
- Apply letter-spacing via inline style
- Pass task title through `applyGlyphBlockout(title, task.id, rowIndex)`
- Ensure base letter-spacing at top is normal, increases toward bottom

**Acceptance Criteria:**
- Top rows have normal letter-spacing
- Bottom rows have increased letter-spacing
- Glyph blockout increases toward bottom
- Text remains readable at top, degrades toward bottom
- Primary text maintains ≥4.5:1 contrast (verified in later accessibility task)

**Verification:**
- Create 10+ tasks to fill ledger
- Visually verify degradation increases from top to bottom
- Re-render multiple times, verify blockout doesn't flicker

---

### Task 5.6: Create Task Input Component

**Requirements:** Req 1 (Task Creation), Req 22 (Hover and Focus States)  
**Design Reference:** Section 11 (Component Structure)

**Description:**
- Create `src/components/TaskInput.tsx`
- Text input field for task title
- Submit button or Enter key to create task
- Wire to `actions.createTask`
- Clear input after successful creation
- Show validation error for empty/whitespace titles (optional)
- Apply IBM Plex Mono font
- Add hover and focus states to input and button

**Acceptance Criteria:**
- Typing and pressing Enter creates task
- Input clears after creation
- Empty submissions rejected
- Hover and focus states visible

**Verification:**
- Type task title, press Enter, verify task appears in ledger
- Try submitting empty title, verify rejection

---

## Phase 6: Visual Atmosphere System

### Task 6.1: Define Color Tokens and CSS Custom Properties

**Requirements:** Req 9 (Visual Atmosphere System), Req 19 (Typography)  
**Design Reference:** Section 6 (Visual System - Color Tokens)

**Description:**
- Create `src/styles/global.css`
- Define CSS custom properties for CALM and HAUNTED colors:
  - `--calm-bg`, `--calm-text`, `--calm-accent`
  - `--haunted-bg`, `--haunted-text`, `--haunted-accent`
- Define computed properties for current mood:
  - `--bg-color`, `--text-color`, `--accent-color`
- Import 'Bodoni Moda' and 'IBM Plex Mono' fonts
- Set base typography rules

**Acceptance Criteria:**
- CSS custom properties defined
- Fonts load successfully
- Base styles apply to body element

**Verification:**
- Inspect computed styles in DevTools
- Verify custom properties exist
- Verify fonts render

---

### Task 6.2: Implement Color Interpolation for UNEASY Mood

**Requirements:** Req 9 (Visual Atmosphere System - criterion 3)  
**Design Reference:** Section 6 (Visual System - Color Interpolation)

**Description:**
- Create `src/utils/colors.ts`
- Implement `hexToRgb(hex: string): { r: number, g: number, b: number }`
- Implement `rgbToHex(r: number, g: number, b: number): string`
- Implement `lerp(a: number, b: number, t: number): number`
- Implement `interpolateColor(colorA: string, colorB: string, progress: number): string`
- In App or root component, compute interpolated colors when mood is UNEASY
- Update CSS custom properties dynamically

**Acceptance Criteria:**
- CALM mood: uses CALM colors
- HAUNTED mood: uses HAUNTED colors
- UNEASY mood: interpolates based on unrest position within 31-70 range
- Colors update smoothly

**Verification:**
- Create tasks to reach UNEASY mood (unrest 31-70)
- Verify colors are between CALM and HAUNTED values
- Inspect `--bg-color` custom property, verify interpolated value

---

### Task 6.3: Implement Film Grain Effect (feTurbulence)

**Requirements:** Req 9 (Visual Atmosphere System - criterion 4)  
**Design Reference:** Section 6 (Visual System - Film Grain)

**Description:**
- In `global.css` or App component, add SVG filter definition for `feTurbulence`
- Create fixed-position overlay div with `filter: url(#grain)`
- Set `mix-blend-mode: overlay`
- Set opacity to CSS custom property `--grain-opacity` (0.2 at CALM, 0.3 at HAUNTED)
- Update grain opacity based on mood in App component

**Acceptance Criteria:**
- Grain effect visible over entire interface
- Opacity increases toward HAUNTED mood
- Grain does not interfere with interactivity (pointer-events: none)

**Verification:**
- Visually inspect grain overlay
- Toggle between moods, verify grain intensity changes

---

### Task 6.4: Implement Scanlines Effect

**Requirements:** Req 9 (Visual Atmosphere System - criterion 5)  
**Design Reference:** Section 6 (Visual System - Effects)

**Description:**
- In `global.css`, add fixed-position div with `repeating-linear-gradient` for scanlines
- Subtle horizontal lines across viewport
- Low opacity to avoid interfering with text readability
- `pointer-events: none`

**Acceptance Criteria:**
- Scanlines visible across interface
- Do not reduce text contrast below accessibility threshold
- Scanlines render consistently across browsers

**Verification:**
- Visually inspect scanlines
- Verify text remains readable

---

### Task 6.5: Implement Radial Vignette

**Requirements:** Req 9 (Visual Atmosphere System - criterion 6)  
**Design Reference:** Section 6 (Visual System - Effects)

**Description:**
- In `global.css`, add fixed-position div with `radial-gradient` vignette
- Vignette intensity scales with unrest (CSS custom property `--vignette-intensity`)
- Compute intensity in App component based on unrest value
- `pointer-events: none`

**Acceptance Criteria:**
- Vignette visible, subtle at CALM
- Vignette intensifies toward HAUNTED
- Does not obscure critical UI elements

**Verification:**
- Toggle between moods, verify vignette intensity changes
- Verify text at edges remains readable

---

### Task 6.6: Implement Chromatic Aberration on Wordmark

**Requirements:** Req 9 (Visual Atmosphere System - criterion 7)  
**Design Reference:** Section 6 (Visual System - Chromatic Aberration)

**Description:**
- Create wordmark component (e.g., "WAKE" title)
- Use 'Bodoni Moda' font
- Apply `text-shadow` with red (#A33128) and cyan (#4E8EA8) offsets
- Offset scales with unrest (CSS custom property `--aberration-offset`)
- Compute offset in App component based on unrest

**Acceptance Criteria:**
- Wordmark displays with chromatic aberration effect
- Effect scales with mood (minimal at CALM, strong at HAUNTED)
- Colors match design specification

**Verification:**
- Visually inspect wordmark
- Toggle between moods, verify aberration intensity changes

---

### Task 6.7: Implement Mood Transition Animation

**Requirements:** Req 8 (Mood Transition Animation), Req 20 (Animation Quality)  
**Design Reference:** Section 7 (Animation Implementation - Mood Transition)

**Description:**
- Wrap App or root component in Framer Motion `<motion.div>`
- Animate background color, text color, and other CSS properties on mood change
- Use spring animation with 2-4 second duration
- Ensure transition is smooth and atmospheric

**Acceptance Criteria:**
- Mood changes trigger 2-4 second animated transitions
- Colors interpolate smoothly
- All visual effects (grain, vignette, aberration) transition smoothly
- No page navigation or jarring jumps

**Verification:**
- Create/complete tasks to trigger mood changes
- Verify smooth animated transitions
- Verify no layout shifts or flickers

---

### Task 6.8: Add Task Row Entry/Exit Animations

**Requirements:** Req 20 (Animation Quality), Req 27 (Continuous Surface Updates)  
**Design Reference:** Section 7 (Animation Implementation - Task Row Entry/Exit)

**Description:**
- Wrap TaskRow in Framer Motion `<motion.div>`
- Add `initial`, `animate`, and `exit` props for fade/slide animation
- Use `<AnimatePresence>` in Ledger component
- Spring animation with ≥400ms duration
- Ensure each task has stable key (task.id)

**Acceptance Criteria:**
- New tasks animate in smoothly
- Completed/archived tasks animate out smoothly
- No layout shifts during animation
- Animation duration ≥400ms

**Verification:**
- Create task, verify smooth entry animation
- Complete task, verify smooth exit animation

---

## Phase 7: The Switch

### Task 7.1: Create Switch Component

**Requirements:** Req 11 (The Switch), Req 22 (Hover and Focus States)  
**Design Reference:** Section 1 (The Switch)

**Description:**
- Create `src/components/Switch.tsx`
- Render visual toggle switch (lever or button design)
- Wire to `actions.flipSwitch` from context
- Add hover and focus states
- Use Framer Motion for flip animation

**Acceptance Criteria:**
- Switch is visually distinct and styled
- Clicking toggles switch state
- Hover and focus states visible
- Flip animation smooth (spring-based, ≥400ms)

**Verification:**
- Click switch, verify visual state changes
- Tab to switch, verify focus state

---

### Task 7.2: Implement Switch Effect Logic

**Requirements:** Req 11 (The Switch)  
**Design Reference:** Section 1 (The Switch)

**Description:**
- In `AppContext`, implement `flipSwitch(): void`
- Set `switchActive` state to true
- Trigger temporary visual relief:
  - Brighten colors (reduce unrest visually, not actually)
  - Reduce grain/vignette intensity
  - (Presence recede logic added in later Presence task)
- After 3-5 seconds, decay back to true mood-driven state
- Ensure unrest value never changes

**Acceptance Criteria:**
- Flipping switch triggers visual brightening
- Effect decays back to true mood within 3-5 seconds
- Unrest value remains unchanged
- No indication in UI that switch doesn't work

**Verification:**
- Flip switch in HAUNTED mood
- Verify temporary brightening
- Wait 5 seconds, verify decay back to HAUNTED visuals
- Check context, verify unrest unchanged

---

## Phase 8: The Presence

### Task 8.1: Create Presence Component with React Three Fiber

**Requirements:** Req 12 (Presence Appearance)  
**Design Reference:** Section 5 (Presence Rendering Approach)

**Description:**
- Create `src/components/Presence.tsx`
- Set up `<Canvas>` from `@react-three/fiber`
- Create presence group ref and eye sub-group ref
- Add basic lighting (ambient + directional)
- Render single test sphere to verify WebGL working

**Acceptance Criteria:**
- Canvas renders without errors
- Test sphere visible in viewport
- No performance impact on rest of app

**Verification:**
- Open app, verify WebGL canvas renders
- Inspect DevTools, verify no WebGL errors

---

### Task 8.2: Implement Layered Sphere Blur Effect

**Requirements:** Req 12 (Presence Appearance - criteria 2, 3)  
**Design Reference:** Section 5 (Material and Appearance - corrected)

**Description:**
- Define 5 blur layers with size and opacity values from design
- Render nested spheres in presence group
- Use `meshBasicMaterial` with transparency
- Set `depthWrite={false}` to prevent z-fighting
- Use dark color (#1a1a1a or similar)

**Acceptance Criteria:**
- Presence appears as soft blurred form
- No hard edges visible
- Multiple layers create volumetric falloff effect
- Resembles 2D blurred figure from mockups

**Verification:**
- Visually inspect Presence
- Verify soft blur, no hard edges
- Compare to design mockups

---

### Task 8.3: Add Eye-Hollow Meshes

**Requirements:** Req 12 (Presence Appearance - criterion 4)  
**Design Reference:** Section 5 (Material and Appearance - corrected)

**Description:**
- Create eye sub-group within presence group
- Add two dark sphere meshes for eye-hollows
- Position eyes forward and slightly apart
- Use black material (#000000)
- Ensure eyes are children of eye sub-group, which is child of presence group

**Acceptance Criteria:**
- Two dark eye-hollows visible
- Eyes positioned symmetrically
- Eyes are not expressive or friendly
- Component hierarchy correct (presence group → eye group → eye meshes)

**Verification:**
- Visually inspect Presence
- Verify two dark hollows visible
- Verify hierarchy in React DevTools

---

### Task 8.4: Implement Body Idle Drift Animation

**Requirements:** Req 13 (Presence Idle Behavior)  
**Design Reference:** Section 5 (Animation Systems - Idle Drift)

**Description:**
- In Presence component, add `useFrame` hook for animation loop
- Implement layered Perlin/Simplex noise on position and rotation
- Apply noise to presence group ref (body only, not eyes)
- Slow, non-repeating drift (low frequency noise)
- Heavy, not bouncy

**Acceptance Criteria:**
- Presence drifts slowly in 3D space
- Movement is non-repeating (noise-based, not loop)
- Rotation is slow and heavy
- Eye sub-group inherits position but has independent rotation (verified in next task)

**Verification:**
- Watch Presence for 30+ seconds
- Verify slow, non-repeating drift
- Verify no bouncy or mechanical motion

---

### Task 8.5: Implement Gaze Tracking (Eye Sub-Group)

**Requirements:** Req 14 (Presence Gaze Tracking)  
**Design Reference:** Section 5 (Animation Systems - Gaze Tracking - corrected)

**Description:**
- Add cursor position tracking to App or Presence component
- In `useFrame` hook, compute angle from eye sub-group to cursor
- Apply slow lerp to eye sub-group rotation (0.02 interpolation factor)
- Clamp rotation to prevent unnatural angles (-60° to +60°)
- Ensure eye rotation is independent of body drift rotation

**Acceptance Criteria:**
- Eyes rotate toward cursor position
- Eye movement is slow and heavy (not snappy)
- Eyes never fully face camera (clamped rotation)
- Body continues to drift independently of eye gaze

**Verification:**
- Move cursor around screen
- Verify eyes track cursor slowly
- Verify body drift continues independently
- Verify eyes don't rotate beyond clamp limits

---

### Task 8.6: Implement Tab Blur Mischief

**Requirements:** Req 15 (Presence Mischief - Tab Blur)  
**Design Reference:** Section 5 (Animation Systems - Mischief: Tab Blur)

**Description:**
- Add event listeners for `window.blur` and `window.focus`
- On blur: record current presence position
- On focus: jump presence to random new position (no animation)
- Ensure new position is within viewport bounds

**Acceptance Criteria:**
- Switching tabs and returning shows Presence in different position
- Position change is instant (no tween)
- Presence remains within viewport
- Eye gaze resets appropriately

**Verification:**
- Switch to another tab
- Return to app
- Verify Presence moved to new position instantly

---

### Task 8.7: Implement Idle Gaze Drift Mischief

**Requirements:** Req 16 (Presence Mischief - Idle Gaze Drift)  
**Design Reference:** Section 5 (Animation Systems - Mischief: Idle Gaze Drift)

**Description:**
- Track idle time (time since last user interaction)
- When idle > 30 seconds AND mood is UNEASY or HAUNTED:
  - Find oldest active task row position in DOM
  - Drift eye gaze toward that position over 2-3 seconds
  - Hold for 2-3 seconds
  - Return to cursor tracking
- Disabled when mood is CALM

**Acceptance Criteria:**
- After 30s idle in UNEASY/HAUNTED, gaze drifts to oldest task
- Gaze returns to cursor tracking after lingering
- Behavior disabled in CALM mood
- User interaction resets idle timer

**Verification:**
- Enter UNEASY mood, wait 30 seconds without moving mouse
- Verify gaze drifts toward oldest task row
- Move mouse, verify gaze returns to cursor tracking

---

### Task 8.8: Implement Haunted Intrusion Mischief

**Requirements:** Req 17 (Presence Mischief - Haunted Intrusion)  
**Design Reference:** Section 5 (Animation Systems - Mischief: Haunted Intrusion)

**Description:**
- Track next scheduled intrusion timestamp
- When mood enters HAUNTED (or after intrusion fires), schedule next intrusion at random interval 20-90 seconds in future
- When current time >= scheduled time AND mood is HAUNTED, trigger intrusion:
  - Remove blur (set outer layer opacities to 0, core to 1.0)
  - Hold sharp focus for 100-150ms
  - Restore blur
  - Schedule next intrusion (20-90s random)
- Enforce 15-second hard minimum floor if mood exits and re-enters HAUNTED
- Trigger is scheduled, not probabilistic per-frame (rare and unpredictable, not regular cadence)

**Acceptance Criteria:**
- Intrusion only occurs in HAUNTED mood
- Duration is <150ms
- Next intrusion scheduled randomly 20-90 seconds after previous
- 15-second minimum floor enforced
- Intrusions feel rare and unpredictable, not regular
- Complies with strobe safety guidelines

**Verification:**
- Enter HAUNTED mood
- Wait for first intrusion (20-90s)
- Verify brief sharp focus frame
- Wait for second intrusion, verify random interval (not predictable ~15s cycle)
- Log timestamps, verify intervals are 20-90s apart

---

### Task 8.9: Implement Switch Effect on Presence (Recede)

**Requirements:** Req 11 (The Switch - criteria 2, 4)  
**Design Reference:** Section 1 (The Switch)

**Description:**
- Subscribe to `switchActive` state in Presence component
- When switch is flipped, animate Presence to recede (scale down or move back)
- When switch effect decays, animate Presence back to normal
- Use smooth animation (spring or lerp)

**Acceptance Criteria:**
- Flipping switch causes Presence to recede
- Presence returns to normal when effect decays
- Animation is smooth and atmospheric

**Verification:**
- Flip switch
- Verify Presence recedes
- Wait for decay, verify Presence returns

---

### Task 8.10: Create Speech Display Component

**Requirements:** Req 18 (Presence Speech)  
**Design Reference:** Section 5 (Speech System)

**Description:**
- Create `src/components/SpeechBubble.tsx` (or `PresenceSpeech.tsx`)
- Display single line of text near Presence position
- Fade in, hold for 2-3 seconds, fade out
- Use IBM Plex Mono font, uppercase, clinical styling
- Not a speech bubble (no pointer or cartoon styling)

**Acceptance Criteria:**
- Text appears near Presence
- Fades in and out smoothly
- Styling is restrained and institutional
- No more than one line visible at a time

**Verification:**
- Trigger speech manually (temporarily)
- Verify text appears, holds, fades out
- Verify styling matches design

---

### Task 8.11: Implement Speech Trigger System

**Requirements:** Req 18 (Presence Speech)  
**Design Reference:** Section 5 (Speech System)

**Description:**
- Define array of speech lines: "You said tomorrow.", "Nobody touched it.", "You have been here before."
- Trigger speech when:
  - Task transitions to abandoned tier (check daily or on app mount)
  - Mood changes tier (CALM ↔ UNEASY ↔ HAUNTED)
- Select random line from array
- Display using SpeechBubble component
- Ensure speech is rare (don't trigger on every mood change, use cooldown)

**Acceptance Criteria:**
- Speech triggers on task → abandoned transition
- Speech triggers on mood tier change
- Speech uses established clinical lines
- Speech is rare (cooldown or conditional logic)

**Verification:**
- Create old task, wait for it to become abandoned (or manually age it)
- Verify speech triggers
- Create/complete tasks to change mood
- Verify speech triggers on mood tier change

---

## Phase 9: Polish Pass

### Task 9.1: Apply Consistent Spacing Scale

**Requirements:** Req 21 (Spacing and Layout)  
**Design Reference:** Section 1 (What "Premium" Means Here)

**Description:**
- Define spacing scale in CSS custom properties (e.g., 4px, 8px, 16px, 24px, 32px, 48px)
- Apply consistent spacing to all components (margins, padding, gaps)
- Ensure vertical rhythm and alignment

**Acceptance Criteria:**
- All spacing values use scale
- Consistent visual rhythm across interface
- No arbitrary spacing values

**Verification:**
- Inspect computed styles
- Verify spacing values match scale

---

### Task 9.2: Implement Baseline Grid for Typography

**Requirements:** Req 21 (Spacing and Layout)  
**Design Reference:** Section 1 (What "Premium" Means Here)

**Description:**
- Define baseline grid (e.g., 8px or 4px)
- Set line-heights and margins to align text to baseline
- Apply to all text elements (headings, body, labels)

**Acceptance Criteria:**
- Text aligns to baseline grid
- Visual consistency across text elements

**Verification:**
- Overlay baseline grid in DevTools (browser extension or manual)
- Verify text alignment

---

### Task 9.3: Add Hover States to All Interactive Elements

**Requirements:** Req 22 (Hover and Focus States)  
**Design Reference:** Section 1 (What "Premium" Means Here)

**Description:**
- Review all buttons, inputs, and clickable elements
- Add hover states with subtle color/opacity changes
- Ensure styling is restrained (not default browser styles)

**Acceptance Criteria:**
- All interactive elements have hover states
- Hover states visible and consistent
- No default browser hover styles visible

**Verification:**
- Hover over all interactive elements
- Verify hover states apply

---

### Task 9.4: Add Focus States for Keyboard Navigation

**Requirements:** Req 22 (Hover and Focus States)  
**Design Reference:** Section 1 (What "Premium" Means Here)

**Description:**
- Review all interactive elements
- Add focus states with visible outline or glow
- Ensure focus states meet accessibility contrast requirements
- Remove default browser focus outlines, replace with custom

**Acceptance Criteria:**
- All interactive elements have focus states
- Focus states visible when tabbing
- Focus states styled consistently

**Verification:**
- Tab through entire interface
- Verify focus states on all elements
- Verify focus order is logical

---

### Task 9.5: Create In-Universe Loading Screen

**Requirements:** Req 23 (In-Universe Loading)  
**Design Reference:** Section 1 (What "Premium" Means Here)

**Description:**
- Create `src/components/LoadingScreen.tsx`
- Display "OPENING THE RECORD…" or similar institutional text
- Use IBM Plex Mono font, uppercase
- Simple fade-in, no spinner
- Show during initial app load (if needed) or async operations

**Acceptance Criteria:**
- Loading screen displays institutional text
- No generic spinner or logo
- Styling matches atmosphere
- Fades out when loading complete

**Verification:**
- Artificially delay app mount
- Verify loading screen appears with correct text

---

### Task 9.6: Implement Reduced Motion Support

**Requirements:** Req 20 (Animation Quality - implicit accessibility)  
**Design Reference:** Section 10 (Accessibility Implementation - Reduced Motion)

**Description:**
- Detect `prefers-reduced-motion` media query
- Disable or reduce animations when user prefers reduced motion
- Apply to Framer Motion animations (pass `shouldReduceMotion` flag)
- Apply to CSS animations via media query

**Acceptance Criteria:**
- When `prefers-reduced-motion` is enabled, animations reduce to minimal duration
- Mood transitions still occur but instantly or near-instantly
- Task row animations minimal or disabled
- Presence animations minimal or disabled

**Verification:**
- Enable reduced motion in OS settings
- Reload app
- Verify animations are minimal or instant

---

## Phase 10: Accessibility Verification

### Task 10.1: Verify Text Contrast Ratios

**Requirements:** Req 9 (Visual Atmosphere System - criterion 8), Req 10 (Ledger Legibility Degradation - criterion 3)  
**Design Reference:** Section 10 (Accessibility Implementation - Contrast Verification)

**Description:**
- Use browser DevTools or contrast checker tool
- Verify task names have ≥4.5:1 contrast in all moods (CALM, UNEASY, HAUNTED)
- Verify state labels have ≥4.5:1 contrast in all moods
- Verify interactive element text has ≥4.5:1 contrast
- Adjust colors if necessary to meet requirement

**Acceptance Criteria:**
- All primary text meets WCAG AA contrast requirement (≥4.5:1)
- Contrast maintained across all moods
- Degradation effects do not reduce contrast below threshold

**Verification:**
- Use Chrome DevTools contrast checker
- Test in all three moods
- Test at top and bottom of ledger (degradation areas)

---

### Task 10.2: Audit Animation Timing for Safety

**Requirements:** Req 17 (Presence Mischief - Haunted Intrusion - criteria 2, 4, 5), Req 20 (Animation Quality - criterion 3)  
**Design Reference:** Section 10 (Accessibility Implementation - Animation Safety)

**Description:**
- Review all animations for duration
- Ensure no animation completes faster than 400ms (except Haunted intrusion)
- Verify Haunted intrusion is <150ms and limited to once per 15 seconds
- Verify no strobe-like effects (rapid flashing)
- Verify no motion parallax that could cause discomfort

**Acceptance Criteria:**
- All UI animations ≥400ms
- Haunted intrusion <150ms, ≥15s cooldown
- No strobe effects
- No accessibility warnings in DevTools

**Verification:**
- Review animation code
- Manually test animations with stopwatch
- Test Haunted intrusion timing
- Run accessibility audit tools (Lighthouse, axe)

---

### Task 10.3: Test Keyboard Navigation and Screen Reader Support

**Requirements:** Req 22 (Hover and Focus States)  
**Design Reference:** Section 10 (Accessibility Implementation)

**Description:**
- Test entire app using only keyboard (Tab, Enter, Escape)
- Verify logical tab order
- Verify all interactive elements reachable and operable
- Test with screen reader (NVDA, JAWS, or VoiceOver)
- Add ARIA labels where needed for context
- Ensure task titles and state labels are announced

**Acceptance Criteria:**
- All features operable via keyboard
- Focus order is logical
- Screen reader announces task information correctly
- No keyboard traps

**Verification:**
- Navigate entire app with keyboard only
- Use screen reader to verify announcements
- Create, complete, and archive tasks via keyboard

---

### Task 10.4: Cross-Browser and Performance Testing

**Requirements:** N/A (quality assurance)  
**Design Reference:** Section 5 (Technical Architecture - Performance Strategy)

**Description:**
- Test app in Chrome, Firefox, Safari, Edge
- Verify visual effects render consistently
- Verify WebGL Presence renders correctly
- Test on different screen sizes (desktop, tablet)
- Profile performance (React DevTools, Chrome Performance tab)
- Verify flat CSS UI remains performant (WebGL isolated)

**Acceptance Criteria:**
- App works in all major browsers
- Visual effects consistent across browsers
- No performance regressions
- WebGL isolated, no impact on main app performance

**Verification:**
- Load app in each browser
- Verify visual consistency
- Run performance profile, verify no jank
- Verify 60fps in main UI

---

## Phase 11: Grave State and Lost Soul Ghosts

### Task 11.1: Implement Grave State Detection

**Requirements:** Req 28 (Grave State Visual Marker)  
**Design Reference:** Extended Mechanics - Grave State

**Description:**
- Create `src/utils/graveState.ts`
- Implement `isGraveState(task: Task): boolean` function
- Returns true when task tier === 'abandoned'
- Reuses existing `calculateTier()` function

**Acceptance Criteria:**
- Function correctly identifies abandoned tasks (46+ days)
- Returns false for all other tiers
- Pure function with no side effects

**Verification:**
```typescript
const oldTask = createBackdatedTask('Old task', 50);
console.assert(isGraveState(oldTask) === true);

const freshTask = createBackdatedTask('Fresh task', 3);
console.assert(isGraveState(freshTask) === false);
```

---

### Task 11.2: Add Tombstone Marker to TaskRow

**Requirements:** Req 28 (Grave State Visual Marker)  
**Design Reference:** Extended Mechanics - Grave State

**Description:**
- Update `TaskRow.tsx` to check `isGraveState(task)`
- Render tombstone icon/marker when true
- Position inline with task row (left of title or as row decoration)
- Use simple SVG or Unicode character (e.g., ⚰️, 🪦, or custom SVG)

**Acceptance Criteria:**
- Tombstone appears only on abandoned tasks
- Marker is visually distinct but restrained
- Does not break task row layout
- Responsive on mobile

**Verification:**
- Seed abandoned tasks using dev tools
- Verify tombstone markers appear
- Verify markers disappear when task completed/laid to rest

---

### Task 11.3: Create LostSoulGhost Component

**Requirements:** Req 32 (Lost Soul Ghosts)  
**Design Reference:** Extended Mechanics - Lost Soul Ghosts

**Description:**
- Create `src/components/LostSoulGhost.tsx`
- Render plain rounded white sprite with two dot eyes
- Apply soft glow (box-shadow or CSS filter)
- Size: ~40px
- Melancholic appearance (not menacing)

**Acceptance Criteria:**
- Component renders without performance issues
- Visual matches design specification
- Glow effect visible
- Eyes are simple dots, not detailed

**Verification:**
- Render component in isolation
- Verify visual appearance
- Check performance (should be lightweight)

---

### Task 11.4: Implement Lost Soul Orbital Motion

**Requirements:** Req 32 (Lost Soul Ghosts)  
**Design Reference:** Extended Mechanics - Lost Soul Ghosts

**Description:**
- Add orbital motion logic to `LostSoulGhost.tsx`
- Slow, loose oval orbit around anchor point (tombstone)
- 4-8 second loop duration (randomized per instance)
- Gentle sine-wave vertical bob (5-10px amplitude)
- Use CSS transforms or requestAnimationFrame

**Acceptance Criteria:**
- Orbit is smooth and continuous
- Motion is non-reactive (doesn't respond to user input)
- Bob effect layers on top of orbit
- Performance: handles multiple instances (5-10+) smoothly

**Verification:**
- Seed multiple graveState tasks
- Verify each ghost orbits independently
- Check frame rate (should maintain 60fps)
- Verify no layout thrashing

---

### Task 11.5: Spawn Lost Soul per Grave State Task

**Requirements:** Req 32 (Lost Soul Ghosts)  
**Design Reference:** Extended Mechanics - Lost Soul Ghosts

**Description:**
- Update `TaskRow.tsx` to spawn `LostSoulGhost` when `isGraveState(task)` is true
- Position relative to parent task row
- Pass unique key (task.id) to prevent React warnings
- Remove ghost when task exits graveState

**Acceptance Criteria:**
- One ghost per graveState task
- Ghosts appear/disappear correctly with task state changes
- No duplicate ghosts for same task
- Cleanup on unmount

**Verification:**
- Complete a graveState task, verify ghost disappears
- Lay a graveState task to rest, verify ghost disappears
- Create new graveState task, verify ghost appears

---

## Phase 12: Ambient Ghosts and Poltergeist Effects

### Task 12.1: Create AmbientGhost Component

**Requirements:** Req 30 (Ambient Ghosts)  
**Design Reference:** Extended Mechanics - Ambient Ghosts

**Description:**
- Create `src/components/AmbientGhost.tsx`
- Translucent white/gray sprite (larger than Lost Soul, ~60x80px)
- Wispy, abstract shape (no detailed features)
- Soft glow or blur
- Visually distinct from Lost Soul ghosts

**Acceptance Criteria:**
- Component renders translucent sprite
- Visual is abstract/wispy, not detailed
- Size is appropriate for screen drift
- Distinct from Lost Soul design

**Verification:**
- Render component in isolation
- Compare visually to Lost Soul ghost
- Verify translucency and glow

---

### Task 12.2: Implement Ambient Ghost Drift Animation

**Requirements:** Req 30 (Ambient Ghosts)  
**Design Reference:** Extended Mechanics - Ambient Ghosts

**Description:**
- Add CSS animation for left-to-right drift
- Duration: 20-30 seconds
- Start off-screen left, end off-screen right
- Linear timing (constant speed)
- Use CSS transforms for performance

**Acceptance Criteria:**
- Ghost drifts smoothly across full viewport width
- Animation is continuous (no stuttering)
- Uses hardware-accelerated transforms
- Removes self after animation completes

**Verification:**
- Render ambient ghost
- Verify smooth drift across screen
- Check performance (should not impact frame rate)

---

### Task 12.3: Spawn Ambient Ghosts on UNEASY Mood

**Requirements:** Req 30 (Ambient Ghosts)  
**Design Reference:** Extended Mechanics - Ambient Ghosts

**Description:**
- Update AppContext or create `AmbientGhostManager` component
- When mood enters UNEASY, spawn 2-4 ambient ghosts
- Stagger vertical positions (random within viewport height)
- Stagger start times (delays of 0s, 2s, 4s, 6s)
- When mood exits UNEASY, fade out and remove ghosts

**Acceptance Criteria:**
- Ghosts appear when mood becomes UNEASY
- 2-4 ghosts spawn (randomized count)
- Vertical positions are staggered
- Start times are staggered (not all at once)
- Ghosts fade out when mood changes away from UNEASY

**Verification:**
- Seed tasks to reach UNEASY mood
- Verify 2-4 ghosts appear
- Verify staggered positions and timings
- Complete tasks to exit UNEASY, verify ghosts fade

---

### Task 12.4: Add Companion Speech for Ambient Ghosts

**Requirements:** Req 31 (Companion Speech - Ambient Ghosts)  
**Design Reference:** Extended Mechanics - Companion Speech

**Description:**
- Update Companion speech system (or create if not yet implemented)
- When ambient ghosts become visible (mood enters UNEASY), trigger line: "Look at the window."
- Speak line only once per UNEASY mood entry
- Use established clinical voice

**Acceptance Criteria:**
- Line triggers when mood enters UNEASY
- Line appears only once (not repeated if ghosts continue)
- Voice/styling matches existing Companion lines
- Line fades out after 2-3 seconds

**Verification:**
- Seed UNEASY mood
- Verify "Look at the window." appears
- Exit and re-enter UNEASY, verify line triggers again
- Verify line doesn't repeat if staying in UNEASY

---

### Task 12.5: Implement Poltergeist Bulb Flicker

**Requirements:** Req 29 (Poltergeist Bulb Behavior)  
**Design Reference:** Extended Mechanics - Poltergeist Bulb Behavior

**Description:**
- Create or update bulb component (may be part of Visual_System)
- When mood is HAUNTED, dim bulb (reduce opacity to ~0.4)
- Add irregular flicker animation (not a fixed loop)
- Use noise-based or random timing for flicker intervals
- Restore brightness when mood exits HAUNTED

**Acceptance Criteria:**
- Bulb dims when mood becomes HAUNTED
- Flicker animation is irregular (not predictable)
- Bulb restores to normal brightness when exiting HAUNTED
- Flicker is subtle, not seizure-inducing

**Verification:**
- Seed HAUNTED mood
- Verify bulb dims and flickers
- Exit HAUNTED mood, verify bulb restores
- Verify flicker timing is irregular

---

### Task 12.6: Add Companion Speech for Bulb Dim

**Requirements:** Req 39 (Companion Speech - Extended Ladder)  
**Design Reference:** Extended Mechanics - Companion Speech

**Description:**
- When bulb dims (mood enters HAUNTED), trigger Companion line: "The poltergeist is getting angry."
- Speak once per HAUNTED mood entry
- Use established clinical voice

**Acceptance Criteria:**
- Line triggers when mood enters HAUNTED
- Line appears only once per entry
- Voice/styling matches other Companion lines

**Verification:**
- Seed HAUNTED mood
- Verify "The poltergeist is getting angry." appears
- Exit and re-enter HAUNTED, verify line triggers again

---

## Phase 13: Entity Countdown System

### Task 13.1: Implement Entity Eligibility Check

**Requirements:** Req 33 (Entity Countdown Eligibility)  
**Design Reference:** Extended Mechanics - Entity Countdown System

**Description:**
- Create `src/utils/entitySystem.ts`
- Implement `checkEntityEligibility(tasks: Task[], mood: Mood): boolean`
- Calculate percentage of active tasks in graveState
- Return true if percentage is 70-80% AND mood is HAUNTED
- Make threshold configurable (const or config value)

**Acceptance Criteria:**
- Function correctly calculates graveState percentage
- Returns true only when both conditions met (70-80% + HAUNTED)
- Threshold is easily tunable

**Verification:**
```typescript
const tasks = [
  createGraveStateTask(), // 46+ days
  createGraveStateTask(),
  createGraveStateTask(),
  createFreshTask(), // Not graveState
];
// 75% graveState
const eligible = checkEntityEligibility(tasks, 'HAUNTED');
console.assert(eligible === true);
```

---

### Task 13.2: Implement Establishing Beat Visual

**Requirements:** Req 34 (Entity Establishing Beat and Countdown)  
**Design Reference:** Extended Mechanics - Entity Countdown System

**Description:**
- Create `EstablishingBeat.tsx` component
- Render door-open visual (SVG or image of door partway open)
- Entity silhouette visible beyond door
- Component displays as full-screen overlay
- Instantaneous appearance (no fade-in), brief duration (<200ms)

**Acceptance Criteria:**
- Visual is clear and atmospheric
- Displays as overlay (doesn't disrupt ledger layout)
- Duration is brief (instantaneous feel)
- Dismissed automatically after display

**Verification:**
- Trigger establishing beat manually
- Verify door-open visual appears
- Verify brief duration
- Verify ledger remains underneath

---

### Task 13.3: Implement Countdown Timer Component

**Requirements:** Req 34 (Entity Establishing Beat and Countdown)  
**Design Reference:** Extended Mechanics - Entity Countdown System

**Description:**
- Create `EntityCountdown.tsx` component
- Display countdown timer in MM:SS format
- Position in HUD (top corner or dedicated area)
- Update every second
- Visual styling matches Wake aesthetic (monospace, clinical)

**Acceptance Criteria:**
- Timer displays correctly formatted time
- Updates smoothly (no visible lag)
- Styled consistently with app
- Visible at all times when countdown active
- Screen-reader accessible (announce time remaining)

**Verification:**
- Start countdown manually
- Verify timer displays and counts down
- Verify format is correct (MM:SS)
- Test with screen reader

---

### Task 13.4: Implement Countdown State Management

**Requirements:** Req 34 (Entity Establishing Beat and Countdown)  
**Design Reference:** Extended Mechanics - Entity Countdown System

**Description:**
- Add countdown state to AppContext:
  - `countdownActive: boolean`
  - `countdownStartTime: number`
  - `countdownBaseSeconds: number`
  - `countdownBonusSeconds: number`
- Implement `startCountdown()` function
- Implement `addCountdownTime(seconds: number)` function
- Implement `calculateTimeRemaining(): number` function

**Acceptance Criteria:**
- State management tracks countdown accurately
- Time remaining calculation is correct
- Bonus time can be added during countdown
- Functions are pure where possible

**Verification:**
```typescript
startCountdown(300); // 5 minutes
// Wait 1 second
console.assert(calculateTimeRemaining() === 299);
addCountdownTime(60); // Add 1 minute
console.assert(calculateTimeRemaining() === 359);
```

---

### Task 13.5: Wire Entity Eligibility to Countdown Trigger

**Requirements:** Req 33, Req 34  
**Design Reference:** Extended Mechanics - Entity Countdown System

**Description:**
- In AppContext or EntitySystem, check eligibility on task/mood changes
- When eligibility is met for first time in session:
  1. Trigger establishing beat
  2. After beat ends, start countdown
- Track `entityTriggeredThisSession` to ensure one-time trigger

**Acceptance Criteria:**
- Establishing beat triggers when eligibility first met
- Countdown starts immediately after beat ends
- Does not trigger again in same session
- Eligibility check runs efficiently (not every frame)

**Verification:**
- Seed tasks to meet eligibility (70-80% graveState + HAUNTED)
- Verify establishing beat appears
- Verify countdown starts after beat
- Complete/lay to rest tasks, verify countdown doesn't re-trigger

---

### Task 13.6: Add Time Bonus on Task Completion

**Requirements:** Req 34 (criterion 6)  
**Design Reference:** Extended Mechanics - Entity Countdown System

**Description:**
- Update `completeTask()` and `layTaskToRest()` in AppContext
- If countdown is active, add 5-10 minutes to bonus time
- Make bonus amount configurable
- Trigger visual feedback (brief highlight on timer)

**Acceptance Criteria:**
- Task completion during countdown adds time
- Bonus amount is correct (5-10 minutes, configurable)
- Timer visually acknowledges time addition
- Works for both complete and lay to rest actions

**Verification:**
- Start countdown
- Complete a task
- Verify time remaining increases by bonus amount
- Verify visual feedback appears

---

### Task 13.7: Implement Countdown Reaching Zero

**Requirements:** Req 34 (criterion 7), Req 37 (Game Over State)  
**Design Reference:** Extended Mechanics - Entity Countdown System, Game Over State

**Description:**
- When `calculateTimeRemaining()` reaches zero, trigger game-over state
- Set `gameOverActive: true` in state
- Stop countdown
- Trigger Companion death line
- Show Game Over screen (see Phase 14)

**Acceptance Criteria:**
- Game over triggers exactly at zero (not before/after)
- Countdown stops
- Companion death line triggers
- State transition is clean

**Verification:**
- Start countdown with short duration (30s for testing)
- Wait for zero
- Verify game-over state activates
- Verify no errors in console

---

## Phase 14: Screen Shake and Audio

### Task 14.1: Create Shake Wrapper Component

**Requirements:** Req 35 (Screen Shake and Dread Effect)  
**Design Reference:** Extended Mechanics - Screen Shake / Dread Effect

**Description:**
- Create `ShakeWrapper.tsx` component
- Wraps ledger/main content
- Applies CSS transform based on shake amplitude
- Shake is 2D (x and y offset)
- Underlying content remains interactive

**Acceptance Criteria:**
- Wrapper applies transform without breaking layout
- Ledger remains fully interactive
- Transform uses hardware acceleration (translate, not position)
- Performance: no jank when shaking

**Verification:**
- Apply manual shake values
- Verify content shakes
- Verify buttons/inputs remain clickable
- Check DevTools performance tab

---

### Task 14.2: Implement Bidirectional Shake Amplitude

**Requirements:** Req 35 (criteria 4-5)  
**Design Reference:** Extended Mechanics - Screen Shake / Dread Effect

**Description:**
- Implement `calculateShakeAmplitude(timeRemaining: number, maxTime: number): number`
- Amplitude increases as time decreases
- Amplitude decreases when time is added (bidirectional)
- Continuous function, not stepped
- Apply to ShakeWrapper

**Acceptance Criteria:**
- Amplitude correctly reflects urgency
- Adding time reduces shake immediately
- Function is smooth, not jumpy
- Amplitude range is reasonable (0-10px)

**Verification:**
- Start countdown
- Verify shake starts near-zero
- Wait, verify shake increases
- Complete task (add time), verify shake decreases

---

### Task 14.3: Implement prefers-reduced-motion Alternative

**Requirements:** Req 35 (criteria 7-8)  
**Design Reference:** Extended Mechanics - Screen Shake / Dread Effect

**Description:**
- Detect `prefers-reduced-motion` media query
- When enabled, replace shake with:
  - Vignette tightening (reduce radial-gradient size)
  - Desaturation (increase grayscale filter)
  - Pulsing border glow (box-shadow animation)
- Transition: snap, not ease
- Amplitude drives effect intensity, not shake

**Acceptance Criteria:**
- Media query detection works
- Alternative effects apply when enabled
- Effects use same amplitude calculation
- Transitions snap (no easing)
- No shake motion occurs

**Verification:**
- Enable prefers-reduced-motion in OS/browser
- Start countdown
- Verify no shake motion
- Verify vignette/desaturation/glow appear
- Verify transitions snap instantly

---

### Task 14.4: Implement Audio System Foundation

**Requirements:** Req 36 (Audio Escalation)  
**Design Reference:** Extended Mechanics - Audio Escalation

**Description:**
- Create `src/utils/audioSystem.ts`
- Set up Web Audio API context or HTML5 Audio
- Implement `playSound(soundId: string, volume: number, loop: boolean)` function
- Implement `stopSound(soundId: string)` function
- Implement `setVolume(soundId: string, volume: number)` function
- Load placeholder audio files (can be silent/minimal for now)

**Acceptance Criteria:**
- Audio system initializes without errors
- Sounds can be played and stopped
- Volume can be adjusted
- Supports looping sounds
- No audio on first user interaction (follow browser autoplay policies)

**Verification:**
- Play test sound
- Verify audio plays
- Adjust volume, verify change
- Stop sound, verify silence

---

### Task 14.5: Add Footsteps/Banging Audio

**Requirements:** Req 36 (criterion 1-2)  
**Design Reference:** Extended Mechanics - Audio Escalation

**Description:**
- Add footsteps/banging audio files (or placeholder)
- Trigger when unrest climbs toward HAUNTED
- Volume scales with unrest (louder as unrest increases)
- Irregular timing (not strict beat)
- Independent of countdown state

**Acceptance Criteria:**
- Audio plays when unrest is high (60+)
- Volume increases as unrest approaches 100
- Timing is irregular
- Audio loops appropriately
- Fades out when unrest decreases

**Verification:**
- Seed high unrest tasks
- Verify footsteps/banging audio plays
- Verify volume scales with unrest
- Complete tasks, verify audio fades

---

### Task 14.6: Add Heartbeat Audio During Countdown

**Requirements:** Req 36 (criteria 3-5)  
**Design Reference:** Extended Mechanics - Audio Escalation

**Description:**
- Add heartbeat audio file (loop)
- Trigger when Entity countdown becomes active
- Tempo increases as time decreases (60-120 BPM range)
- Volume scales with urgency
- Stacks on top of footsteps/banging
- Fades out when countdown ends

**Acceptance Criteria:**
- Heartbeat starts when countdown starts
- Tempo increases as time runs out
- Volume increases with urgency
- Layers correctly with other audio
- Stops when countdown ends or game over

**Verification:**
- Start countdown
- Verify heartbeat begins
- Wait, verify tempo increases
- Complete task, verify tempo decreases
- End countdown, verify heartbeat stops

---

## Phase 15: Resurrection Points and Game Over

### Task 15.1: Implement Resurrection Points State

**Requirements:** Req 38 (Resurrection Points System)  
**Design Reference:** Extended Mechanics - Resurrection Points System

**Description:**
- Add to AppContext:
  - `resurrectionPoints: number`
  - `basePointsPerTask: number` (e.g., 100)
  - `countdownBonusMultiplier: number` (e.g., 2)
- Implement `awardPoints(isCountdownActive: boolean)` function
- Persist points to localStorage

**Acceptance Criteria:**
- Points state tracked correctly
- Base points configurable
- Bonus multiplier configurable
- Points persist across sessions

**Verification:**
```typescript
awardPoints(false); // Not countdown
console.assert(resurrectionPoints === 100);

awardPoints(true); // During countdown
console.assert(resurrectionPoints === 300); // 100 + (100 * 2)
```

---

### Task 15.2: Award Points on Task Completion

**Requirements:** Req 38  
**Design Reference:** Extended Mechanics - Resurrection Points System

**Description:**
- Update `completeTask()` and `layTaskToRest()` in AppContext
- Call `awardPoints(countdownActive)` after task state change
- Trigger visual feedback (see next task)

**Acceptance Criteria:**
- Points awarded on every task completion
- Bonus awarded during countdown
- Points update immediately in state

**Verification:**
- Complete task normally, verify base points awarded
- Start countdown, complete task, verify bonus points awarded
- Check localStorage, verify points persisted

---

### Task 15.3: Create Resurrection Points HUD

**Requirements:** Req 38  
**Design Reference:** Extended Mechanics - Resurrection Points System

**Description:**
- Create `ResurrectionScore.tsx` component
- Display current points total
- Position in HUD (top corner opposite countdown timer)
- Styled in Wake aesthetic (monospace, clinical)
- Animate number on update (brief highlight or count-up)

**Acceptance Criteria:**
- Always visible
- Updates immediately when points awarded
- Animation is subtle and brief
- Styled consistently with app

**Verification:**
- Complete tasks
- Verify score updates
- Verify animation plays
- Check styling matches app

---

### Task 15.4: Create Game Over Screen Component

**Requirements:** Req 37 (Game Over State)  
**Design Reference:** Extended Mechanics - Game Over State

**Description:**
- Create `GameOverScreen.tsx` component
- Display as full-screen overlay
- Show:
  - Companion death line
  - "RECORD CLOSED" or similar heading
  - Final resurrection points
  - Restart button
  - (Optional) Stats: time survived, tasks completed
- Styled in Wake aesthetic

**Acceptance Criteria:**
- Overlay covers entire viewport
- All elements readable and accessible
- Restart button functional
- Styling matches app theme
- Screen-reader accessible

**Verification:**
- Trigger game over manually
- Verify screen appears
- Verify all elements display
- Test restart button
- Test with screen reader

---

### Task 15.5: Implement Game Over Trigger

**Requirements:** Req 37  
**Design Reference:** Extended Mechanics - Game Over State

**Description:**
- When countdown reaches zero, set `gameOverActive: true`
- Select and display Companion death line
- Show GameOverScreen component
- Stop all audio
- Preserve localStorage (don't auto-reset)

**Acceptance Criteria:**
- Game over triggers correctly
- Companion line displays
- Screen appears immediately
- Audio stops
- Data preserved in localStorage

**Verification:**
- Let countdown reach zero
- Verify game over screen appears
- Verify death line displays
- Verify audio stops
- Check localStorage, verify data intact

---

### Task 15.6: Implement Restart Flow

**Requirements:** Req 37 (criterion 4)  
**Design Reference:** Extended Mechanics - Game Over State

**Description:**
- Implement restart button handler
- Clear countdown state
- Reset Entity eligibility flag
- Hide game over screen
- Keep tasks and points (user manually clears if desired)
- Restart audio system

**Acceptance Criteria:**
- Restart button returns to functional ledger
- Countdown state cleared
- Entity can trigger again (if conditions met)
- Tasks preserved
- Points preserved
- No errors on restart

**Verification:**
- Trigger game over
- Click restart
- Verify ledger appears
- Verify tasks still present
- Verify points preserved
- Create/complete tasks, verify app functional

---

### Task 15.7: Add Companion Encouragement Line

**Requirements:** Req 39 (criterion 3)  
**Design Reference:** Extended Mechanics - Companion Speech

**Description:**
- When task is completed during countdown, trigger short encouragement line
- Lines: "You bought time." / "It's still watching." / "Keep going."
- Use established clinical voice
- Fades in/out like other Companion lines

**Acceptance Criteria:**
- Line triggers on task completion during countdown
- Random selection from pool of lines
- Voice/styling matches other Companion lines
- Doesn't interfere with other UI

**Verification:**
- Start countdown
- Complete task
- Verify encouragement line appears
- Complete another task, verify different line may appear

---

## Task Summary (Updated)

**Total Tasks:** 80 tasks

**Original Phases:** 49 tasks  
**Extended Phases:** 31 tasks

**Phase Breakdown:**
1. Project Scaffold: 2 tasks (COMPLETE)
2. Data Layer: 2 tasks (COMPLETE)
3. Core Calculation Logic: 4 tasks (COMPLETE)
4. App State and Context: 4 tasks (COMPLETE)
5. Ledger UI: 6 tasks (COMPLETE)
6. Visual Atmosphere System: 8 tasks
7. The Switch: 2 tasks
8. The Presence: 11 tasks
9. Polish Pass: 6 tasks
10. Accessibility Verification: 4 tasks
11. **Grave State and Lost Soul Ghosts: 5 tasks (NEW)**
12. **Ambient Ghosts and Poltergeist Effects: 6 tasks (NEW)**
13. **Entity Countdown System: 7 tasks (NEW)**
14. **Screen Shake and Audio: 6 tasks (NEW)**
15. **Resurrection Points and Game Over: 7 tasks (NEW)**

**Status:**
- **Phases 1-5:** Completed (Tasks 1.1-5.6) = 20 tasks complete
- **Phases 6-10:** Original specification (Requirements 1-27) = 29 tasks remaining
- **Phases 11-15:** Extended mechanics (Requirements 28-40) = 31 tasks (new)

**No Superseded Tasks:** All original tasks (1.1-10.4) remain valid. Extended mechanics layer on top of existing implementation without breaking changes.

**Next Steps:**
- Continue with Phase 6 (Visual Atmosphere System) for core app
- Then proceed to Phases 11-15 for supernatural escalation
- Or tackle extended mechanics first if prioritizing demo features
