// Wake - State Label Lookup

import { Mood, TaskTier } from '../types';

export const STATE_LABELS: Record<Mood, Record<TaskTier, string>> = {
  CALM: {
    fresh: 'PATIENT',
    lingering: 'STIRRING',
    old: 'STIRRING',
    abandoned: 'WATCHING',
  },
  UNEASY: {
    fresh: 'WAITING',
    lingering: 'STIRRING',
    old: 'RESTLESS',
    abandoned: 'AT THE DOOR',
  },
  HAUNTED: {
    fresh: 'AWAKE',
    lingering: 'RESTLESS',
    old: 'AT THE DOOR',
    abandoned: 'IN THE ROOM',
  },
};

/**
 * Get state label for a given tier and mood
 */
export function getStateLabel(tier: TaskTier, mood: Mood): string {
  return STATE_LABELS[mood][tier];
}
