# Wake - Specification Changelog

## 2026-11-18: Supernatural Escalation Extension

### Summary

Extended original specification (Requirements 1-27) with supernatural escalation mechanics (Requirements 28-40). Original requirements remain unchanged and fully valid.

### New Terminology

- **graveState**: Internal name for visual state of abandoned tasks (46+ days); renders tombstone marker
- **Lost Soul Ghost**: Per-task spirit orbiting tombstone markers in graveState
- **Ambient Ghost**: UNEASY-tier decorative spirits drifting across screen
- **The Entity**: Hostile threat arriving when too many tasks reach graveState
- **Entity Countdown**: Real-time timer; game-over if reaches zero
- **Resurrection Points**: Running score for task completions (feedback only, not spendable)
- **Audio_System**: New system component for sound effects and ambient audio

### Clarifications

- **"Lay to Rest"**: Remains unchanged; deliberate player action to archive tasks
- **"The Presence" / "The Companion"**: Same entity; observer role; never becomes threat
- **Mood thresholds**: CALM (0-30), UNEASY (31-70), HAUNTED (71-100) remain unchanged
- **Unrest formula**: Tier contributions (5/12/22/35) remain unchanged

### New Requirements Added

**Requirement 28**: Grave State Visual Marker (tombstone on abandoned tasks)
**Requirement 29**: Poltergeist Bulb Behavior (dim and flicker at HAUNTED)
**Requirement 30**: Ambient Ghosts (2-4 sprites drifting at UNEASY)
**Requirement 31**: Companion Speech - Ambient Ghosts ("Look at the window.")
**Requirement 32**: Lost Soul Ghosts (per-task, orbit tombstones)
**Requirement 33**: Entity Countdown Eligibility (70-80% graveState + HAUNTED)
**Requirement 34**: Entity Establishing Beat and Countdown (hard cut, real-time timer)
**Requirement 35**: Continuous Screen Shake and Dread Effect (escalating with urgency)
**Requirement 36**: Audio Escalation (footsteps, heartbeat loop)
**Requirement 37**: Game Over State (Companion delivers death line)
**Requirement 38**: Resurrection Points System (visible score, not currency)
**Requirement 39**: Companion Speech - Extended Ladder (poltergeist, countdown, encouragement lines)
**Requirement 40**: Companion Remains Observer (never becomes threat)

### Design Implications

1. **Visual System Extension**
   - Tombstone markers for graveState tasks
   - Ghost sprite rendering (2 types: Lost Soul, Ambient)
   - Bulb flicker animation
   - Screen shake wrapper layer
   - Countdown timer display
   - Resurrection points HUD element

2. **New System Components**
   - Audio_System for footsteps, heartbeat, ambient sounds
   - Entity_Controller for countdown logic and game-over triggers
   - Score_System for resurrection points tracking

3. **Interaction Changes**
   - Task completion during countdown adds 5-10 minutes
   - Companion speech triggers expanded (4 new lines)
   - Game-over screen with restart flow

4. **Accessibility Considerations**
   - prefers-reduced-motion: replace shake with vignette/desaturation
   - Countdown timer must be screen-reader accessible
   - Audio cues must have visual alternatives

### Assumptions to Confirm

1. **Entity Eligibility Threshold**: 70-80% of tasks in graveState (needs tuning)
2. **Countdown Time Extension**: 5-10 minutes per completion (needs tuning)
3. **Game Over Behavior**: Dedicated screen vs. full reset (currently: dedicated screen)
4. **Countdown Base Duration**: Not specified (needs definition)

### Superseded/Extended Requirements

**None superseded.** All original requirements (1-27) remain fully valid.

**Extended:**
- Requirement 10 (Ledger Legibility Degradation): Now includes tombstone markers for graveState
- Requirement 12-18 (Presence/Companion): Clarified as observer, never threat; speech extended
- Requirement 9 (Visual Atmosphere): Extended with bulb flicker, ghosts, shake effects

### Implementation Note

The new mechanics layer on top of existing systems without breaking changes:
- graveState is a visual reskin of existing "abandoned" tier (no new backend logic)
- Entity eligibility reuses HAUNTED mood threshold
- Ambient ghosts triggered by existing UNEASY mood range
- Resurrection points extend existing task completion flow

No breaking changes to Task data model, unrest formula, or core mechanics.
