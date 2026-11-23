# Wake - Dev Tools Reference

## Test Data Seeding Utility

A development-only utility for visual QA and testing. Automatically tree-shaken from production builds.

### Usage

#### Browser Console

Open the browser console in dev mode (`npm run dev`) and run:

```javascript
// Seed CALM mood (unrest ~22)
window.seedTestData.calm();

// Seed UNEASY mood (unrest ~56)
window.seedTestData.uneasy();

// Seed HAUNTED mood (unrest 100)
window.seedTestData.haunted();

// Seed balanced tasks across all tiers
window.seedTestData.balanced();

// Seed 20 tasks for ledger degradation testing
window.seedTestData.degradation();

// Clear all tasks
window.seedTestData.clear();
```

#### UI Panel

A dev-only panel appears in the bottom-right corner when running in development mode. Click to expand and use the buttons to seed test data.

---

## Seeding Presets

### CALM Preset
**Target:** Unrest ~22 (CALM mood: 0-30)

**Tasks:**
- 2 fresh tasks (1-3 days old)
- 1 lingering task (10 days old)

**Use Case:** Test CALM mood visuals, minimal atmosphere effects

---

### UNEASY Preset
**Target:** Unrest ~56 (UNEASY mood: 31-70)

**Tasks:**
- 2 fresh tasks (2-4 days old)
- 2 lingering tasks (12-18 days old)
- 1 old task (28 days old)

**Use Case:** Test UNEASY mood, color interpolation, mid-range atmosphere

---

### HAUNTED Preset
**Target:** Unrest 100 (HAUNTED mood: 71-100)

**Tasks:**
- 2 fresh tasks (1-3 days old)
- 2 lingering tasks (10-15 days old)
- 3 old tasks (25-40 days old)
- 4 abandoned tasks (50-120 days old)

**Total unrest:** 240+ (clamped to 100)

**Use Case:** Test HAUNTED mood, maximum atmosphere, Presence intrusion behavior

---

### Balanced Preset
**Target:** All tiers represented equally

**Tasks:**
- 2 fresh (2-3 days old)
- 2 lingering (12-15 days old)
- 2 old (30-35 days old)
- 2 abandoned (50-60 days old)

**Use Case:** Test state label lookup table, tier-based behaviors

---

### Degradation Test Preset
**Target:** Visual QA for ledger legibility degradation

**Tasks:** 20 random tasks with ages spanning 1-80 days

**Use Case:** 
- Test letter-spacing increase toward bottom
- Test glyph blockout determinism
- Verify degradation doesn't flicker on re-renders
- Check contrast ratios across all rows

---

## Task Tier Reference

| Tier       | Age Range | Unrest Contribution | Example Dates (from today) |
|------------|-----------|---------------------|---------------------------|
| fresh      | 0-7 days  | 5 per task          | 1-7 days ago              |
| lingering  | 8-20 days | 12 per task         | 10, 15, 18 days ago       |
| old        | 21-45 days| 22 per task         | 25, 30, 40 days ago       |
| abandoned  | 46+ days  | 35 per task         | 50, 60, 90, 120 days ago  |

---

## Mood Ranges

| Mood    | Unrest Range | Color Palette    | Atmosphere               |
|---------|--------------|------------------|--------------------------|
| CALM    | 0-30         | #07070A / #C9A86A| Minimal grain, no vignette |
| UNEASY  | 31-70        | Interpolated     | Mid grain, scaling vignette |
| HAUNTED | 71-100       | #040405 / #A33128| Max grain, heavy vignette, Presence intrusion |

---

## Implementation Notes

### Production Safety

- All seeding code wrapped in `if (import.meta.env.DEV)` checks
- Vite tree-shakes unused code in production builds
- No impact on production bundle size
- UI panel only renders in dev mode

### File Location

- **Source:** `src/utils/devSeeding.ts`
- **Import:** Dynamically imported in `src/App.tsx` (dev only)

### Functions Exposed

```typescript
window.seedTestData = {
  calm: () => void,
  uneasy: () => void,
  haunted: () => void,
  balanced: () => void,
  degradation: () => void,
  clear: () => void,
}
```

All functions save to localStorage and reload the page to reflect changes.

---

## Visual QA Checklist

Use the seeding utility to verify:

- [ ] State labels update correctly for each tier in each mood
- [ ] Unrest calculation matches formula (sum of tier contributions)
- [ ] Mood changes trigger at correct thresholds (30, 70)
- [ ] Letter-spacing increases smoothly toward bottom of ledger
- [ ] Glyph blockout is deterministic (doesn't flicker)
- [ ] Blockout rate increases toward bottom
- [ ] Primary text maintains ≥4.5:1 contrast in all moods
- [ ] Color interpolation works smoothly in UNEASY range
- [ ] Visual effects (grain, vignette) scale with mood
- [ ] Presence behaviors trigger correctly (idle drift, gaze, intrusion)
- [ ] Complete/Lay to Rest actions update unrest immediately
- [ ] localStorage persistence works across page reloads

---

## Tips

1. **Testing Mood Transitions:** Seed CALM, then manually create/complete tasks to watch transitions
2. **Testing HAUNTED Intrusion:** Seed HAUNTED preset and wait 20-90 seconds for intrusion
3. **Testing Degradation:** Seed 20 tasks, scroll through ledger to see spacing/blockout progression
4. **Resetting State:** Use `window.seedTestData.clear()` to start fresh
5. **Console Logging:** Each seed function logs the expected unrest value

---

## Future Enhancements (if needed)

- Add preset for testing Switch behavior (high unrest + switch flip)
- Add preset for testing Presence speech triggers (tasks transitioning to abandoned)
- Add timer-based aging simulation (advance task ages without waiting)
- Add unrest slider (precise unrest value testing)
