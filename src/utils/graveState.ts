// Wake - Grave State Detection

import { Task } from '../types';
import { calculateTier } from './calculations';

/**
 * Check if a task is in graveState (abandoned tier)
 * graveState is the internal name for tasks that have reached 46+ days unresolved
 * Visual treatment: tombstone marker + Lost Soul ghost
 */
export function isGraveState(task: Task): boolean {
  return calculateTier(task) === 'abandoned';
}
