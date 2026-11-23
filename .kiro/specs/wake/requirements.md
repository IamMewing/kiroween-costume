# Requirements Document

## Introduction

Wake is a premium single-page task tracker with a "quietly wrong" aesthetic—an institutional record system where unresolved tasks manifest as ambient unrest, and a Presence watches your neglect accumulate. Built for the Kiroween 2026 Costume Contest, Wake tracks tasks through aging tiers that contribute to a computed unrest level, which drives mood-based visual atmosphere and entity behavior without page navigation.

## Glossary

- **Task**: A tracked work item with id, title, creation timestamp, status, and last-touched timestamp
- **Task_Tier**: Age classification of active tasks (fresh, lingering, old, abandoned) based on days since creation
- **Unrest**: Integer metric (0–100) computed from sum of active task tier contributions
- **Mood**: Categorical state (CALM, UNEASY, HAUNTED) derived from unrest ranges
- **Task_State_Label**: Per-task display label determined by lookup table of task tier and mood
- **The_Presence**: Non-friendly WebGL entity that observes user behavior and reacts to unrest
- **The_Switch**: Interactive UI element that provides temporary visual relief without affecting unrest
- **Ledger**: The main task list display surface
- **Task_Manager**: Core system managing task lifecycle and state
- **Unrest_Calculator**: System computing unrest from active tasks
- **Mood_Resolver**: System determining mood from unrest value
- **State_Label_Resolver**: System determining task state labels from tier and mood
- **Visual_System**: CSS and SVG effects engine responding to mood
- **Presence_Controller**: WebGL component managing entity appearance and behavior
- **Animation_Controller**: System managing mood transition animations
- **Storage_Manager**: System persisting data to localStorage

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
