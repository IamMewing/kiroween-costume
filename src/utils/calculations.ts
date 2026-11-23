// Wake - Core Calculations

import { Task, TaskTier, Mood } from '../types';

const ONE_DAY_MS = 1000 * 60 * 60 * 24;

/**
 * Calculate task tier based on age
 * Returns null for non-active tasks
 */
export function calculateTier(task: Task): TaskTier | null {
  if (task.status !== 'active') return null;

  const ageInMs = Date.now() - task.createdAt;
  const ageInDays = ageInMs / ONE_DAY_MS;

  if (ageInDays <= 7) return 'fresh';
  if (ageInDays <= 20) return 'lingering';
  if (ageInDays <= 45) return 'old';
  return 'abandoned';
}

/**
 * Calculate unrest from all tasks
 * Returns integer 0-100
 */
export function calculateUnrest(tasks: Task[]): number {
  const contributions = {
    fresh: 5,
    lingering: 12,
    old: 22,
    abandoned: 35,
  };

  const sum = tasks
    .filter(task => task.status === 'active')
    .reduce((acc, task) => {
      const tier = calculateTier(task);
      return tier ? acc + contributions[tier] : acc;
    }, 0);

  return Math.max(0, Math.min(100, sum));
}

/**
 * Calculate mood from unrest value
 */
export function calculateMood(unrest: number): Mood {
  if (unrest >= 0 && unrest <= 30) return 'CALM';
  if (unrest >= 31 && unrest <= 70) return 'UNEASY';
  return 'HAUNTED';
}
