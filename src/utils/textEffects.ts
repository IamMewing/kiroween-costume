// Wake - Text Effects

/**
 * Simple deterministic hash function
 */
export function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash);
}

/**
 * Apply deterministic glyph blockout to text
 * Blocked characters remain stable across re-renders
 */
export function applyGlyphBlockout(
  text: string, 
  taskId: string, 
  rowIndex: number
): string {
  // Blockout rate increases toward bottom rows
  const blockoutRate = rowIndex * 0.05;
  
  return text.split('').map((char, charIndex) => {
    // Hash seed combines taskId + rowIndex + charIndex for determinism
    const seed = hashString(`${taskId}-${rowIndex}-${charIndex}`);
    const threshold = (seed % 1000) / 1000; // Normalize to 0-1
    
    return threshold < blockoutRate ? '█' : char;
  }).join('');
}
