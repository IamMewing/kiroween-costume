// Wake - Type Definitions

export type TaskStatus = "active" | "completed" | "laid_to_rest";

export type TaskTier = "fresh" | "lingering" | "old" | "abandoned";

export type Mood = "CALM" | "UNEASY" | "HAUNTED";

export interface Task {
  id: string;
  title: string;
  createdAt: number;  // Unix timestamp (milliseconds)
  status: TaskStatus;
  lastTouchedAt: number;  // Unix timestamp (milliseconds)
}
