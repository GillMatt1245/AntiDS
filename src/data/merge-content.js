/**
 * Merge all generated JSON batch files into a single concepts.js file
 * Run this after generating new batches: node src/data/merge-content.js
 */

import { readdir, readFile, writeFile } from 'fs/promises';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const GENERATED_DIR = join(__dirname, 'generated');
const OUTPUT_FILE = join(__dirname, 'concepts.js');

/**
 * Seeded random number generator for consistent shuffling
 * This ensures the same concept appears on the same day each year
 */
function seededRandom(seed) {
  const x = Math.sin(seed++) * 10000;
  return x - Math.floor(x);
}

/**
 * Shuffle array using seeded random (Fisher-Yates algorithm)
 * Seed is fixed so order is always the same
 */
function seededShuffle(array, seed = 42) {
  const shuffled = [...array];
  let currentSeed = seed;
  
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(seededRandom(currentSeed++) * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  
  return shuffled;
}

async function mergeContent() {
  console.log('Merging content batches...\n');
  
  try {
    const files = await readdir(GENERATED_DIR);
    const jsonFiles = files.filter(f => f.endsWith('.json')).sort();
    
    console.log(`Found ${jsonFiles.length} batch files:`);
    jsonFiles.forEach(f => console.log(`  - ${f}`));
    
    let allConcepts = [];
    
    for (const file of jsonFiles) {
      const content = await readFile(join(GENERATED_DIR, file), 'utf-8');
      const concepts = JSON.parse(content);
      allConcepts = allConcepts.concat(concepts);
      console.log(`  Added ${concepts.length} concepts from ${file}`);
    }
    
    // Define categories with metadata
    const categories = [
      { id: 'stoicism', name: 'Stoicism', icon: 'pillar', color: '#6366f1' },
      { id: 'philosophy', name: 'Philosophy', icon: 'brain', color: '#8b5cf6' },
      { id: 'strategy', name: 'Strategy', icon: 'chess', color: '#ef4444' },
      { id: 'religion', name: 'Religion', icon: 'moon', color: '#06b6d4' },
      { id: 'self-growth', name: 'Self-Growth', icon: 'seedling', color: '#ec4899' },
      { id: 'history', name: 'History', icon: 'scroll', color: '#f59e0b' },
      { id: 'productivity', name: 'Productivity', icon: 'rocket', color: '#22c55e' }
    ];
    
    // Shuffle concepts so they're mixed across categories
    console.log('\nShuffling concepts for variety...');
    const shuffledConcepts = seededShuffle(allConcepts);
    
    // Generate the JS module
    const output = `/**
 * AntiDS - Wisdom Content Database
 * Auto-generated from batch files - DO NOT EDIT DIRECTLY
 * Generated: ${new Date().toISOString()}
 * Total concepts: ${shuffledConcepts.length}
 * Note: Concepts are shuffled for variety in daily viewing
 */

export const categories = ${JSON.stringify(categories, null, 2)};

export const concepts = ${JSON.stringify(shuffledConcepts, null, 2)};

/**
 * Get a random concept from the database
 */
export function getRandomConcept() {
  return concepts[Math.floor(Math.random() * concepts.length)];
}

/**
 * Get today's concept (based on day of year for consistency)
 */
export function getTodaysConcept() {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now - start;
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
  return concepts[dayOfYear % concepts.length];
}

/**
 * Get concepts by category
 */
export function getConceptsByCategory(categoryId) {
  return concepts.filter(c => c.category === categoryId);
}

/**
 * Get a concept by ID
 */
export function getConceptById(id) {
  return concepts.find(c => c.id === id);
}

/**
 * Get concept count by category
 */
export function getCategoryCounts() {
  const counts = {};
  concepts.forEach(c => {
    counts[c.category] = (counts[c.category] || 0) + 1;
  });
  return counts;
}
`;
    
    await writeFile(OUTPUT_FILE, output);
    
    console.log(`\n✅ Merged ${allConcepts.length} concepts into concepts.js`);
    
    // Count by category
    const counts = {};
    allConcepts.forEach(c => {
      counts[c.category] = (counts[c.category] || 0) + 1;
    });
    console.log('\nBy category:');
    Object.entries(counts).forEach(([cat, count]) => {
      console.log(`  ${cat}: ${count}`);
    });
    
  } catch (error) {
    console.error('Error merging content:', error);
    process.exit(1);
  }
}

mergeContent();
