// Wake - Dev-Only Test Data Seeding Utility
// NOT included in production builds

import { Task } from '../types';
import { saveTasks } from './storage';

const ONE_DAY_MS = 1000 * 60 * 60 * 24;

/**
 * Generate a task with backdated createdAt timestamp
 */
function createBackdatedTask(title: string, daysAgo: number): Task {
  const now = Date.now();
  const createdAt = now - (daysAgo * ONE_DAY_MS);
  
  return {
    id: `dev-${createdAt}-${Math.random().toString(36).substr(2, 9)}`,
    title,
    createdAt,
    status: 'active',
    lastTouchedAt: createdAt,
  };
}

/**
 * Seed a balanced set of tasks across all tiers (moderate unrest)
 * Unrest: ~34 (2×5 + 2×12 + 2×22 = 78... but only 2 fresh + 2 lingering = 34)
 */
export function seedBalancedTasks(): Task[] {
  const tasks: Task[] = [
    // Fresh (0-7 days): 2 tasks × 5 = 10 unrest
    createBackdatedTask('Review quarterly metrics', 2),
    createBackdatedTask('Update documentation', 3),
    
    // Lingering (8-20 days): 2 tasks × 12 = 24 unrest
    createBackdatedTask('Refactor authentication module', 12),
    createBackdatedTask('Schedule team retrospective', 15),
    
    // Old (21-45 days): 2 tasks × 22 = 44 unrest
    createBackdatedTask('Migrate database schema', 30),
    createBackdatedTask('Implement feature flags system', 35),
    
    // Abandoned (46+ days): 2 tasks × 35 = 70 unrest
    createBackdatedTask('Address technical debt in legacy code', 50),
    createBackdatedTask('Archive unused repositories', 60),
  ];
  
  console.log('Seeded balanced tasks (Total unrest: ~148, clamped to 100 = HAUNTED)');
  return tasks;
}

/**
 * Seed minimal tasks (low unrest, CALM mood)
 * Unrest: ~17 (2 fresh + 1 lingering = 10 + 12 = 22)
 */
export function seedCalmTasks(): Task[] {
  const tasks: Task[] = [
    createBackdatedTask('Write weekly status update', 1),
    createBackdatedTask('Review pull requests', 3),
    createBackdatedTask('Plan sprint goals', 10),
  ];
  
  console.log('Seeded calm tasks (Total unrest: ~22 = CALM)');
  return tasks;
}

/**
 * Seed moderate tasks (mid unrest, UNEASY mood)
 * Unrest: ~46 (2 fresh + 2 lingering + 1 old = 10 + 24 + 22 = 56)
 */
export function seedUneasyTasks(): Task[] {
  const tasks: Task[] = [
    createBackdatedTask('Fix production bug', 2),
    createBackdatedTask('Update dependencies', 4),
    createBackdatedTask('Write integration tests', 12),
    createBackdatedTask('Optimize query performance', 18),
    createBackdatedTask('Redesign onboarding flow', 28),
  ];
  
  console.log('Seeded uneasy tasks (Total unrest: ~56 = UNEASY)');
  return tasks;
}

/**
 * Seed heavy tasks (high unrest, HAUNTED mood)
 * Unrest: 100+ (multiple old and abandoned tasks)
 */
export function seedHauntedTasks(): Task[] {
  const tasks: Task[] = [
    // Fresh: 2 × 5 = 10
    createBackdatedTask('Respond to client inquiry', 1),
    createBackdatedTask('Update roadmap presentation', 3),
    
    // Lingering: 2 × 12 = 24
    createBackdatedTask('Deploy hotfix to staging', 10),
    createBackdatedTask('Configure monitoring alerts', 15),
    
    // Old: 3 × 22 = 66
    createBackdatedTask('Complete security audit', 25),
    createBackdatedTask('Migrate to new infrastructure', 32),
    createBackdatedTask('Implement accessibility improvements', 40),
    
    // Abandoned: 4 × 35 = 140 (clamped to 100)
    createBackdatedTask('Resolve critical architectural issues', 50),
    createBackdatedTask('Complete documentation overhaul', 65),
    createBackdatedTask('Address years-old technical debt', 90),
    createBackdatedTask('Finish abandoned refactor project', 120),
  ];
  
  console.log('Seeded haunted tasks (Total unrest: 240+, clamped to 100 = HAUNTED)');
  return tasks;
}

/**
 * Seed tasks for ledger degradation testing (many tasks to see visual decay)
 */
export function seedLedgerDegradationTest(): Task[] {
  const tasks: Task[] = [];
  
  // Create 20 tasks at various ages to test degradation
  for (let i = 0; i < 20; i++) {
    const daysAgo = Math.floor(Math.random() * 80) + 1; // 1-80 days
    tasks.push(createBackdatedTask(`Task ${i + 1}: ${generateTaskTitle()}`, daysAgo));
  }
  
  console.log('Seeded 20 tasks for ledger degradation testing');
  return tasks;
}

/**
 * Generate random task title for variety
 */
function generateTaskTitle(): string {
  const actions = [
    'Review', 'Update', 'Refactor', 'Implement', 'Fix', 'Optimize',
    'Deploy', 'Configure', 'Migrate', 'Test', 'Document', 'Archive'
  ];
  
  const subjects = [
    'authentication system', 'database queries', 'API endpoints',
    'user interface', 'error handling', 'caching layer',
    'monitoring dashboard', 'backup procedures', 'logging system',
    'deployment pipeline', 'test coverage', 'documentation site'
  ];
  
  const action = actions[Math.floor(Math.random() * actions.length)];
  const subject = subjects[Math.floor(Math.random() * subjects.length)];
  
  return `${action} ${subject}`;
}

/**
 * Clear all tasks (useful for resetting between tests)
 */
export function clearAllTasks(): void {
  saveTasks([]);
  console.log('Cleared all tasks');
  window.location.reload();
}

// Expose functions to window for console access (dev only)
if (import.meta.env.DEV) {
  const win = window as any;
  
  win.seedTestData = {
    balanced: () => {
      const tasks = seedBalancedTasks();
      saveTasks(tasks);
      window.location.reload();
    },
    calm: () => {
      const tasks = seedCalmTasks();
      saveTasks(tasks);
      window.location.reload();
    },
    uneasy: () => {
      const tasks = seedUneasyTasks();
      saveTasks(tasks);
      window.location.reload();
    },
    haunted: () => {
      const tasks = seedHauntedTasks();
      saveTasks(tasks);
      window.location.reload();
    },
    degradation: () => {
      const tasks = seedLedgerDegradationTest();
      saveTasks(tasks);
      window.location.reload();
    },
    clear: clearAllTasks,
  };
  
  console.log('%c[DEV] Test data seeding available:', 'color: #C9A86A; font-weight: bold;');
  console.log('  window.seedTestData.calm()       - Seed CALM mood tasks (unrest ~22)');
  console.log('  window.seedTestData.uneasy()     - Seed UNEASY mood tasks (unrest ~56)');
  console.log('  window.seedTestData.haunted()    - Seed HAUNTED mood tasks (unrest 100)');
  console.log('  window.seedTestData.balanced()   - Seed balanced tasks across all tiers');
  console.log('  window.seedTestData.degradation() - Seed 20 tasks for visual testing');
  console.log('  window.seedTestData.clear()      - Clear all tasks');
}
