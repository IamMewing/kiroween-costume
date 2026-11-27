# Requirements Document

## Introduction

Wake is a premium single-page task tracker with a "quietly wrong" aesthetic—an institutional record system where unresolved tasks manifest as ambient unrest, and supernatural entities watch your neglect accumulate. Built for the Kiroween 2026 Costume Contest, Wake tracks tasks through aging tiers that contribute to a computed unrest level, which drives mood-based visual atmosphere and escalating supernatural threats.

Tasks that reach 46+ days unresolved enter "graveState" (shown as tombstones), spawning Lost Soul ghosts that orbit their markers. As unrest climbs into UNEASY range (31-70), ambient ghosts drift across the screen. At HAUNTED levels (71-100), the bulb dims and flickers. When too many tasks fall into graveState, the Entity arrives with a real-time countdown—complete tasks to buy time, or face game over.

The Companion observes and narrates but never becomes the threat. All mechanics operate on a single continuous surface without page navigation.

## Glossary

- **Task**: A tracked work item with id, title, creation timestamp, status, and last-touched timestamp
- **Task_Tier**: Age classification of active tasks (fresh, lingering, old, abandoned) based on days since creation
- **Unrest**: Integer metric (0–100) computed from sum of active task tier contributions
- **Mood**: Categorical state (CALM, UNEASY, HAUNTED) derived from unrest ranges
- **Task_State_Label**: Per-task display label determined by lookup table of task tier and mood
- **The_Presence** (also **The_Companion**): Non-friendly WebGL entity that observes user behavior and reacts to unrest; delivers commentary but never becomes a threat
- **The_Switch**: Interactive UI element that provides temporary visual relief without affecting unrest
- **Ledger**: The main task list display surface
- **graveState**: Internal name for visual state when a task reaches "abandoned" tier (46+ days); renders tombstone marker
- **Lost_Soul_Ghost**: Per-task spirit anchored to tasks in graveState; orbits tombstone marker
- **Ambient_Ghost**: UNEASY-tier translucent sprite drifting across screen; unrelated to specific tasks
- **The_Entity**: Hostile supernatural threat that arrives when too many tasks reach graveState
- **Entity_Countdown**: Real-time timer started when Entity eligibility is met; game-over if reaches zero
- **Resurrection_Points**: Running score awarded for task completions; feedback signal, not spendable currency
- **Task_Manager**: Core system managing task lifecycle and state
- **Unrest_Calculator**: System computing unrest from active tasks
- **Mood_Resolver**: System determining mood from unrest value
- **State_Label_Resolver**: System determining task state labels from tier and mood
- **Visual_System**: CSS and SVG effects engine responding to mood
- **Presence_Controller**: WebGL component managing Companion appearance and behavior
- **Animation_Controller**: System managing mood transition animations
- **Storage_Manager**: System persisting data to localStorage
- **Audio_System**: System managing sound effects and ambient audio based on threat level

## Requirements

### Requirement 1: Task Creation

**User Story:** As a user, I want to create new tasks, so that I can track work items in the record.

#### Acceptance Criteria

1. WHEN a user submits a task title, THE Task_Manager SHALL create a task with unique id, the provided title, current timestamp as createdAt, status "active", and current timestamp as lastTouchedAt
2. WHEN a task is created, THE Task_Manager SHALL add it to the ledger
3. WHEN a task is created, THE Storage_Manager SHALL persist the task to localStorage
4. THE Task_Manager SHALL accept task titles between 1 and 500 characters
5. WHEN a task title contains only whitespace, THE Task_Manager SHALL reject the creation

### Requirement 2: Task Completion

**User Story:** As a user, I want to mark tasks complete, so that I can resolve them and reduce unrest.

#### Acceptance Criteria

1. WHEN a user marks a task complete, THE Task_Manager SHALL change the task status to "completed"
2. WHEN a task status changes to "completed", THE Task_Manager SHALL remove the task from the ledger
3. WHEN a task is completed, THE Storage_Manager SHALL persist the updated task list to localStorage
4. WHEN a task is completed, THE Visual_System SHALL animate the bulb steadying or brightening over 1000ms ±200ms
5. WHEN a task is completed, THE Unrest_Calculator SHALL recompute unrest immediately

### Requirement 3: Laying Tasks to Rest

**User Story:** As a user, I want to lay tasks to rest, so that I can archive them with dignity rather than deletion.

#### Acceptance Criteria

1. WHEN a user lays a task to rest, THE Task_Manager SHALL change the task status to "laid_to_rest"
2. WHEN a task status changes to "laid_to_rest", THE Task_Manager SHALL move the task to the permanent archive
3. WHEN a task is laid to rest, THE Storage_Manager SHALL persist the updated task list and archive to localStorage
4. WHEN a task is laid to rest, THE Unrest_Calculator SHALL recompute unrest immediately
5. THE Task_Manager SHALL preserve all task properties (id, title, createdAt, lastTouchedAt) when moving to archive

### Requirement 4: Task Tier Classification

**User Story:** As the system, I want to classify active tasks by age, so that older tasks contribute more to unrest.

#### Acceptance Criteria

1. WHEN computing tier for an active task, THE Task_Manager SHALL calculate days since createdAt using current timestamp
2. WHEN days since creation is 0 to 7, THE Task_Manager SHALL assign tier "fresh"
3. WHEN days since creation is 8 to 20, THE Task_Manager SHALL assign tier "lingering"
4. WHEN days since creation is 21 to 45, THE Task_Manager SHALL assign tier "old"
5. WHEN days since creation is 46 or greater, THE Task_Manager SHALL assign tier "abandoned"
6. THE Task_Manager SHALL compute tier only for tasks with status "active"

### Requirement 5: Unrest Calculation

**User Story:** As the system, I want to compute unrest from active tasks, so that task neglect manifests as ambient dread.

#### Acceptance Criteria

1. WHEN computing unrest, THE Unrest_Calculator SHALL sum contributions from all active tasks
2. WHEN a task has tier "fresh", THE Unrest_Calculator SHALL add 5 to the sum
3. WHEN a task has tier "lingering", THE Unrest_Calculator SHALL add 12 to the sum
4. WHEN a task has tier "old", THE Unrest_Calculator SHALL add 22 to the sum
5. WHEN a task has tier "abandoned", THE Unrest_Calculator SHALL add 35 to the sum
6. WHEN the sum exceeds 100, THE Unrest_Calculator SHALL clamp the result to 100
7. WHEN the sum is below 0, THE Unrest_Calculator SHALL clamp the result to 0
8. THE Unrest_Calculator SHALL recompute unrest after any task status change

### Requirement 6: Mood Determination

**User Story:** As the system, I want to derive mood from unrest, so that the atmosphere reflects task burden.

#### Acceptance Criteria

1. WHEN unrest is 0 to 30, THE Mood_Resolver SHALL set mood to CALM
2. WHEN unrest is 31 to 70, THE Mood_Resolver SHALL set mood to UNEASY
3. WHEN unrest is 71 to 100, THE Mood_Resolver SHALL set mood to HAUNTED
4. THE Mood_Resolver SHALL recompute mood whenever unrest changes

### Requirement 7: Task State Label Resolution

**User Story:** As a user, I want to see how the record views each task, so that I understand task urgency through institutional language.

#### Acceptance Criteria

1. WHEN mood is CALM and tier is "fresh", THE State_Label_Resolver SHALL return "PATIENT"
2. WHEN mood is CALM and tier is "lingering", THE State_Label_Resolver SHALL return "STIRRING"
3. WHEN mood is CALM and tier is "old", THE State_Label_Resolver SHALL return "STIRRING"
4. WHEN mood is CALM and tier is "abandoned", THE State_Label_Resolver SHALL return "WATCHING"
5. WHEN mood is UNEASY and tier is "fresh", THE State_Label_Resolver SHALL return "WAITING"
6. WHEN mood is UNEASY and tier is "lingering", THE State_Label_Resolver SHALL return "STIRRING"
7. WHEN mood is UNEASY and tier is "old", THE State_Label_Resolver SHALL return "RESTLESS"
8. WHEN mood is UNEASY and tier is "abandoned", THE State_Label_Resolver SHALL return "AT THE DOOR"
9. WHEN mood is HAUNTED and tier is "fresh", THE State_Label_Resolver SHALL return "AWAKE"
10. WHEN mood is HAUNTED and tier is "lingering", THE State_Label_Resolver SHALL return "RESTLESS"
11. WHEN mood is HAUNTED and tier is "old", THE State_Label_Resolver SHALL return "AT THE DOOR"
12. WHEN mood is HAUNTED and tier is "abandoned", THE State_Label_Resolver SHALL return "IN THE ROOM"

### Requirement 8: Mood Transition Animation

**User Story:** As a user, I want to experience mood changes, so that unrest shifts feel atmospheric and institutional.

#### Acceptance Criteria

1. WHEN mood changes, THE Animation_Controller SHALL animate the transition over 2000ms to 4000ms
2. WHEN mood changes toward HAUNTED, THE Visual_System SHALL dim the light
3. WHEN mood changes toward HAUNTED, THE Visual_System SHALL intensify film grain opacity
4. WHEN mood changes toward HAUNTED, THE Presence_Controller SHALL increase Presence size or proximity
5. THE Animation_Controller SHALL complete mood transitions without page navigation

### Requirement 9: Visual Atmosphere System

**User Story:** As a user, I want the interface to reflect current mood, so that unrest is viscerally present.

#### Acceptance Criteria

1. WHEN mood is CALM, THE Visual_System SHALL set background color to #07070A, text color to #D8D2C6, and accent color to #C9A86A
2. WHEN mood is HAUNTED, THE Visual_System SHALL set background color to #040405, text color to #C9C2B5, and accent color to #A33128
3. WHEN mood is UNEASY, THE Visual_System SHALL interpolate colors between CALM and HAUNTED values based on unrest within the 31–70 range
4. THE Visual_System SHALL apply feTurbulence film grain overlay with opacity between 0.2 and 0.3
5. THE Visual_System SHALL apply repeating-linear-gradient scanlines
6. WHEN unrest increases, THE Visual_System SHALL scale radial vignette intensity
7. WHEN unrest increases, THE Visual_System SHALL increase chromatic aberration offset on wordmark using red #A33128 and cyan #4E8EA8
8. THE Visual_System SHALL maintain task name and state text contrast above 4.5:1

### Requirement 10: Ledger Legibility Degradation

**User Story:** As a user, I want the ledger to lose coherence toward the bottom, so that the record feels corrupted by unrest.

#### Acceptance Criteria

1. WHEN rendering ledger rows, THE Visual_System SHALL increase letter-spacing toward bottom rows
2. WHEN rendering ledger rows, THE Visual_System SHALL apply glyph blockout effect toward bottom rows
3. THE Visual_System SHALL degrade legibility using letter-spacing and glyph blockout, not contrast reduction

### Requirement 11: The Switch

**User Story:** As a user, I want to flip the switch, so that I can attempt relief (even though it doesn't work).

#### Acceptance Criteria

1. WHEN a user activates The_Switch, THE Visual_System SHALL brighten the light
2. WHEN a user activates The_Switch, THE Presence_Controller SHALL recede The_Presence
3. WHEN The_Switch is activated, THE Animation_Controller SHALL animate the effect over a few seconds
4. WHEN The_Switch effect completes, THE Visual_System SHALL decay back to the true mood-driven state
5. WHEN The_Switch is activated, THE Unrest_Calculator SHALL NOT modify unrest
6. THE Visual_System SHALL NOT display any indication that The_Switch does not affect unrest

### Requirement 12: Presence Appearance

**User Story:** As a user, I want The_Presence to exist in the interface, so that I feel observed by the record.

#### Acceptance Criteria

1. THE Presence_Controller SHALL render The_Presence as an isolated WebGL component using React Three Fiber
2. THE Presence_Controller SHALL render The_Presence with soft volumetric blur or fog effect
3. THE Presence_Controller SHALL render The_Presence without hard edges
4. THE Presence_Controller SHALL render two dark eye-hollows on The_Presence
5. THE Presence_Controller SHALL NOT render The_Presence as friendly, cartoon-like, or mascot-like

### Requirement 13: Presence Idle Behavior

**User Story:** As a user, I want The_Presence to move naturally, so that it feels wrong rather than mechanical.

#### Acceptance Criteria

1. WHILE The_Presence is idle, THE Presence_Controller SHALL animate slow non-repeating drift
2. WHILE The_Presence is idle, THE Presence_Controller SHALL use layered noise for drift animation
3. THE Presence_Controller SHALL NOT use bouncy or spring-based idle animation

### Requirement 14: Presence Gaze Tracking

**User Story:** As a user, I want The_Presence to watch my cursor, so that I feel its attention.

#### Acceptance Criteria

1. WHEN the cursor moves, THE Presence_Controller SHALL rotate eye-hollows toward cursor position
2. WHEN tracking cursor, THE Presence_Controller SHALL apply slow spring or lerp interpolation
3. WHEN tracking cursor, THE Presence_Controller SHALL clamp rotation to prevent unnatural angles

### Requirement 15: Presence Mischief - Tab Blur

**User Story:** As a user, I want The_Presence to move when I look away, so that it feels unsettling.

#### Acceptance Criteria

1. WHEN the browser tab loses focus, THE Presence_Controller SHALL record The_Presence position
2. WHEN the browser tab regains focus, THE Presence_Controller SHALL move The_Presence to a different position
3. WHEN repositioning after tab blur, THE Presence_Controller SHALL NOT animate the movement

### Requirement 16: Presence Mischief - Idle Gaze Drift

**User Story:** As a user, I want The_Presence to notice old tasks, so that I feel judged for neglect.

#### Acceptance Criteria

1. WHEN the user has been idle for approximately 30 seconds, THE Presence_Controller SHALL drift The_Presence gaze toward the oldest task row
2. WHEN mood is UNEASY or worse, THE Presence_Controller SHALL enable idle gaze drift behavior
3. THE Presence_Controller SHALL NOT drift gaze when mood is CALM

### Requirement 17: Presence Mischief - Haunted Intrusion

**User Story:** As a user, I want The_Presence to intrude when haunted, so that high unrest feels genuinely wrong.

#### Acceptance Criteria

1. WHEN mood is HAUNTED, THE Presence_Controller SHALL occasionally render a single sharp focus frame
2. WHEN rendering sharp focus frame, THE Presence_Controller SHALL limit duration to 150ms or less
3. THE Presence_Controller SHALL render sharp focus frame only when mood is HAUNTED
4. THE Presence_Controller SHALL ensure frame duration complies with strobe safety guidelines
5. THE Presence_Controller SHALL NOT render the sharp focus frame more than once per 15 seconds, regardless of mood duration

### Requirement 18: Presence Speech

**User Story:** As a user, I want The_Presence to speak rarely, so that its voice carries institutional weight.

#### Acceptance Criteria

1. WHEN a task transitions to abandoned tier, THE Presence_Controller SHALL trigger speech
2. WHEN mood changes, THE Presence_Controller SHALL trigger speech
3. WHEN triggering speech, THE Presence_Controller SHALL display clinical voice text
4. THE Presence_Controller SHALL use lines such as "You said tomorrow.", "Nobody touched it.", or "You have been here before."
5. THE Presence_Controller SHALL NOT implement The_Presence as a chatbot or conversational agent

### Requirement 19: Typography

**User Story:** As a user, I want the typography to feel premium and institutional, so that Wake looks intentionally designed.

#### Acceptance Criteria

1. THE Visual_System SHALL use 'Bodoni Moda' font for display text and wordmark
2. THE Visual_System SHALL use 'IBM Plex Mono' font for all other text

### Requirement 20: Animation Quality

**User Story:** As a user, I want animations to feel premium, so that interactions are satisfying.

#### Acceptance Criteria

1. THE Animation_Controller SHALL use Framer Motion spring animations for UI transitions
2. THE Animation_Controller SHALL NOT use linear easing for UI transitions
3. THE Animation_Controller SHALL ensure no transition completes faster than 400ms

### Requirement 21: Spacing and Layout

**User Story:** As a user, I want consistent spacing, so that the interface feels professionally crafted.

#### Acceptance Criteria

1. THE Visual_System SHALL apply a consistent spacing scale across all UI elements
2. THE Visual_System SHALL align text to a baseline grid

### Requirement 22: Hover and Focus States

**User Story:** As a user, I want visual feedback on interactive elements, so that I know what I can interact with.

#### Acceptance Criteria

1. THE Visual_System SHALL provide hover states for all interactive elements
2. THE Visual_System SHALL provide focus states for all interactive elements

### Requirement 23: In-Universe Loading

**User Story:** As a user, I want loading states to maintain atmosphere, so that technical delays feel diegetic.

#### Acceptance Criteria

1. WHEN the application is loading, THE Visual_System SHALL display loading text such as "OPENING THE RECORD…"
2. THE Visual_System SHALL use institutional language for all loading and status messages

### Requirement 24: Data Persistence

**User Story:** As a user, I want my tasks to persist between sessions, so that the record remembers.

#### Acceptance Criteria

1. WHEN a task is created, THE Storage_Manager SHALL persist the task to localStorage
2. WHEN a task status changes, THE Storage_Manager SHALL persist the updated task to localStorage
3. WHEN a task is laid to rest, THE Storage_Manager SHALL persist the archive to localStorage
4. WHEN the application loads, THE Storage_Manager SHALL restore tasks from localStorage
5. WHEN the application loads, THE Storage_Manager SHALL restore the archive from localStorage

### Requirement 25: Parse and Print Task Data

**User Story:** As a developer, I want to serialize and deserialize task data, so that persistence is reliable.

#### Acceptance Criteria

1. WHEN serializing tasks, THE Storage_Manager SHALL format task objects as valid JSON
2. WHEN deserializing tasks, THE Storage_Manager SHALL parse JSON into task objects
3. THE Storage_Manager SHALL include a pretty printer that formats task objects into valid JSON
4. FOR ALL valid task objects, THE Storage_Manager SHALL ensure that parsing then printing then parsing produces an equivalent object (round-trip property)
5. WHEN deserializing invalid JSON, THE Storage_Manager SHALL return a descriptive error

### Requirement 26: Single Page Experience

**User Story:** As a user, I want to use Wake without page navigation, so that the record feels like a continuous surface.

#### Acceptance Criteria

1. THE Task_Manager SHALL render all task operations on a single page
2. THE Task_Manager SHALL update the ledger without full page reload
3. THE Animation_Controller SHALL transition between states without page navigation

### Requirement 27: Continuous Surface Updates

**User Story:** As a user, I want changes to feel live, so that the record responds immediately to my actions.

#### Acceptance Criteria

1. WHEN a task status changes, THE Task_Manager SHALL update the ledger display immediately
2. WHEN unrest changes, THE Visual_System SHALL update atmosphere immediately
3. WHEN mood changes, THE Animation_Controller SHALL begin transition animation immediately

---

## Extended Requirements (Supernatural Escalation)

**Note:** Requirements 28-37 extend the original specification with additional supernatural mechanics. Requirements 1-27 remain unchanged and fully valid.

### Requirement 28: Grave State Visual Marker

**User Story:** As a user, I want to see visual indication of deeply neglected tasks, so that abandoned work is marked with finality.

#### Acceptance Criteria

1. WHEN a task tier is "abandoned" (46+ days), THE Visual_System SHALL render a tombstone marker on its ledger row
2. THE Visual_System SHALL use the internal name "graveState" for this visual state
3. WHEN a task enters graveState, THE Visual_System SHALL spawn one Lost Soul ghost anchored to that task row (see Requirement 32)
4. THE graveState visual marker SHALL be distinct from the "Lay to Rest" user action
5. THE tombstone marker SHALL be rendered inline with the task row, not as an overlay

### Requirement 29: Poltergeist Bulb Behavior

**User Story:** As a user, I want environmental signals when unrest reaches critical levels, so that the space feels actively hostile.

#### Acceptance Criteria

1. WHEN mood enters HAUNTED (unrest 71-100), THE Visual_System SHALL dim the hanging bulb
2. WHEN mood is HAUNTED, THE Visual_System SHALL add flicker animation to the bulb
3. THE bulb flicker SHALL be irregular, not a fixed loop
4. WHEN mood exits HAUNTED, THE Visual_System SHALL restore bulb to previous brightness
5. THE bulb behavior SHALL reuse the existing HAUNTED mood threshold, not introduce new logic

### Requirement 30: Ambient Ghosts (UNEASY Tier)

**User Story:** As a user, I want subtle supernatural presence during moderate unrest, so that the environment feels watched.

#### Acceptance Criteria

1. WHEN mood is UNEASY (unrest 31-70), THE Visual_System SHALL spawn 2-4 translucent ghost sprites
2. THE ambient ghosts SHALL drift slowly left-to-right across the screen
3. THE ambient ghosts SHALL appear at staggered vertical positions and intervals
4. THE ambient ghosts SHALL be non-interactive and unrelated to specific tasks
5. WHEN mood exits UNEASY, THE Visual_System SHALL fade out ambient ghosts
6. THE ambient ghosts SHALL be visually distinct from Lost Soul ghosts (Requirement 32)

### Requirement 31: Companion Speech - Ambient Ghosts

**User Story:** As a user, I want the Companion to acknowledge environmental changes, so that I understand what I'm seeing.

#### Acceptance Criteria

1. WHEN ambient ghosts become visible (mood enters UNEASY), THE Companion SHALL speak the line "Look at the window."
2. THE Companion SHALL speak this line only once per UNEASY mood entry
3. THE line SHALL use the established clinical voice (Requirement 18)

### Requirement 32: Lost Soul Ghosts (Per-Task, Grave State)

**User Story:** As a user, I want abandoned tasks to manifest as individual spirits, so that neglect has visible consequence.

#### Acceptance Criteria

1. WHEN a task enters graveState (tier "abandoned"), THE Visual_System SHALL spawn one Lost Soul ghost anchored to that task row
2. THE Lost Soul SHALL orbit the tombstone marker in a slow, loose oval (4-8 second loop)
3. THE Lost Soul SHALL apply gentle sine-wave vertical bob on top of orbital motion
4. THE Lost Soul SHALL use a plain rounded white sprite with two dot eyes and soft glow
5. THE Lost Soul SHALL be non-reactive and silent
6. THE Lost Soul SHALL be visually melancholic, not menacing
7. THE Visual_System SHALL instance one reusable sprite per graveState task, not render unique heavy elements
8. WHEN a task exits graveState (completed or laid to rest), THE Visual_System SHALL remove its Lost Soul ghost

### Requirement 33: Entity Countdown Eligibility

**User Story:** As a user, I want the system to escalate when too many tasks reach critical age, so that prolonged neglect has stakes.

#### Acceptance Criteria

1. THE system SHALL track the percentage of active tasks in graveState
2. WHEN 70-80% of active tasks are in graveState AND mood is HAUNTED, THE system SHALL mark Entity countdown as eligible
3. THE eligibility check SHALL reuse existing graveState/HAUNTED signals, not introduce new parallel metrics
4. THE exact percentage threshold (70-80%) SHALL be configurable for tuning

### Requirement 34: Entity Establishing Beat and Countdown

**User Story:** As a user, I want a clear signal when the Entity arrives, so that I understand the threat.

#### Acceptance Criteria

1. WHEN Entity countdown becomes eligible for the first time in a session, THE Visual_System SHALL trigger a brief establishing beat
2. THE establishing beat SHALL be a hard cut: door opens partway, Entity visible beyond it
3. THE establishing beat SHALL be instantaneous, not a sustained cutscene
4. IMMEDIATELY after the establishing beat, THE system SHALL start a real-time countdown timer
5. THE ledger SHALL remain fully interactive during the countdown
6. WHEN a user completes a task during active countdown, THE system SHALL add 5-10 minutes to remaining time
7. WHEN countdown reaches zero, THE system SHALL trigger game-over state (Requirement 37)
8. THE countdown timer SHALL be visible to the user

### Requirement 35: Continuous Screen Shake and Dread Effect

**User Story:** As a user, I want escalating environmental feedback during countdown, so that urgency is visceral.

#### Acceptance Criteria

1. WHEN Entity countdown starts, THE Visual_System SHALL apply screen shake to a UI wrapper layer
2. THE screen shake amplitude SHALL start near-zero
3. THE screen shake amplitude SHALL be a continuous function of time remaining on countdown
4. THE shake SHALL escalate as countdown decreases, ease back when time is added
5. THE shake SHALL be bidirectional, not monotonic
6. THE ledger underneath the shake layer SHALL remain fully legible and interactive
7. WHEN prefers-reduced-motion is enabled, THE Visual_System SHALL replace shake with non-motion alternatives (vignette tightening, desaturation, pulsing border glow)
8. WHEN prefers-reduced-motion is enabled, THE transition SHALL snap, not ease

### Requirement 36: Audio Escalation

**User Story:** As a user, I want audio cues that reflect threat level, so that danger is communicated through multiple senses.

#### Acceptance Criteria

1. WHEN unrest climbs toward HAUNTED, THE Audio_System SHALL layer in footsteps/banging sounds
2. THE footsteps/banging SHALL be independent of countdown state
3. WHEN Entity countdown is active, THE Audio_System SHALL add heartbeat loop
4. THE heartbeat tempo and volume SHALL scale with countdown urgency
5. THE heartbeat SHALL stack on top of existing audio (footsteps/banging)
6. WHEN countdown ends or is cancelled, THE Audio_System SHALL fade out heartbeat

### Requirement 37: Game Over State

**User Story:** As a user, I want clear feedback when the Entity countdown expires, so that I understand failure.

**Note:** The choice between a dedicated Game Over screen vs. full ledger reset is an open design assumption pending confirmation.

#### Acceptance Criteria

1. WHEN Entity countdown reaches zero, THE system SHALL trigger game-over state
2. THE Companion SHALL deliver the death line (not a generic system message)
3. THE system SHALL display a dedicated Game Over screen (ASSUMPTION: confirm vs. full reset)
4. THE Game Over screen SHALL provide a restart option
5. THE system SHALL NOT automatically reset localStorage on game over
6. THE system SHALL preserve user data for post-game-over restart

### Requirement 38: Resurrection Points System

**User Story:** As a user, I want visible feedback for task completion, so that progress feels rewarded.

#### Acceptance Criteria

1. THE system SHALL award resurrection points for every task completion
2. THE resurrection points SHALL be a visible running score
3. THE resurrection points SHALL NOT be a spendable currency in v1
4. WHEN a task is completed during active Entity countdown, THE system SHALL award a larger point bonus
5. THE score display SHALL be visible at all times
6. THE resurrection points SHALL persist across sessions in localStorage

### Requirement 39: Companion Speech - Extended Ladder

**User Story:** As a user, I want the Companion to narrate escalating threat, so that I understand system state through voice.

#### Acceptance Criteria

1. WHEN bulb dims at HAUNTED (Requirement 29), THE Companion SHALL speak "The poltergeist is getting angry."
2. WHEN Entity countdown starts (Requirement 34), THE Companion SHALL speak "Complete the task — or it kills you."
3. WHEN a task is completed during active countdown, THE Companion SHALL speak a short encouragement line
4. WHEN Entity countdown reaches zero, THE Companion SHALL deliver the death line
5. THE Companion SHALL use the established clinical voice for all lines
6. THE Companion SHALL NOT become the threat itself

### Requirement 40: Companion Remains Observer

**User Story:** As a user, I want the Companion to remain separate from threats, so that it stays a trusted guide.

#### Acceptance Criteria

1. THE Companion SHALL never attack or threaten the user
2. THE Companion SHALL remain visually distinct from Lost Soul ghosts, ambient ghosts, and the Entity
3. THE Companion speech SHALL maintain its established observer role
4. THE Companion SHALL NOT transform into or merge with hostile supernatural elements
