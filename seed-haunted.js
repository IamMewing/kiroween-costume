// Temporary script to seed HAUNTED mood tasks
// Run this with: node seed-haunted.js

const ONE_DAY_MS = 1000 * 60 * 60 * 24;

function createBackdatedTask(title, daysAgo) {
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

const tasks = [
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

console.log('HAUNTED mood tasks generated:');
console.log(JSON.stringify(tasks, null, 2));
console.log('\nTotal tasks:', tasks.length);
console.log('Expected unrest: 240 (clamped to 100 = HAUNTED)');
console.log('\nCopy the JSON above and paste into localStorage as "wake_tasks"');
console.log('Or in the browser console, run:');
console.log('localStorage.setItem("wake_tasks", \'<paste JSON here>\')');
