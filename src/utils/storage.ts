// Wake - localStorage Persistence

import { Task } from '../types';

const TASKS_KEY = 'wake_tasks';
const ARCHIVE_KEY = 'wake_archive';

/**
 * Save tasks to localStorage
 */
export function saveTasks(tasks: Task[]): void {
  try {
    localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.error('Failed to save tasks to localStorage:', error);
  }
}

/**
 * Load tasks from localStorage
 * Returns empty array if key doesn't exist or parsing fails
 */
export function loadTasks(): Task[] {
  try {
    const data = localStorage.getItem(TASKS_KEY);
    if (!data) return [];
    return JSON.parse(data) as Task[];
  } catch (error) {
    console.error('Failed to load tasks from localStorage:', error);
    return [];
  }
}

/**
 * Save archive to localStorage
 */
export function saveArchive(archive: Task[]): void {
  try {
    localStorage.setItem(ARCHIVE_KEY, JSON.stringify(archive));
  } catch (error) {
    console.error('Failed to save archive to localStorage:', error);
  }
}

/**
 * Load archive from localStorage
 * Returns empty array if key doesn't exist or parsing fails
 */
export function loadArchive(): Task[] {
  try {
    const data = localStorage.getItem(ARCHIVE_KEY);
    if (!data) return [];
    return JSON.parse(data) as Task[];
  } catch (error) {
    console.error('Failed to load archive from localStorage:', error);
    return [];
  }
}

/**
 * Pretty-print tasks as JSON (for debugging)
 */
export function prettyPrintTasks(tasks: Task[]): string {
  return JSON.stringify(tasks, null, 2);
}
