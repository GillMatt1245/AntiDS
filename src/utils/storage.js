/**
 * AntiDS - Storage Utilities
 * Handles localStorage operations for stash, streaks, and history
 */

const STORAGE_KEYS = {
  STASH: 'antids_stash',
  STREAK: 'antids_streak',
  HISTORY: 'antids_history',
  LAST_VISIT: 'antids_last_visit',
  SETTINGS: 'antids_settings',
};

/**
 * Get saved stash items
 */
export function getStash() {
  try {
    const stash = localStorage.getItem(STORAGE_KEYS.STASH);
    return stash ? JSON.parse(stash) : [];
  } catch {
    return [];
  }
}

/**
 * Add item to stash
 */
export function addToStash(concept) {
  const stash = getStash();
  const exists = stash.find(item => item.id === concept.id);
  
  if (!exists) {
    stash.unshift({
      id: concept.id,
      title: concept.title,
      category: concept.category,
      source: concept.source,
      savedAt: new Date().toISOString(),
    });
    localStorage.setItem(STORAGE_KEYS.STASH, JSON.stringify(stash));
  }
  
  return stash;
}

/**
 * Remove item from stash
 */
export function removeFromStash(conceptId) {
  let stash = getStash();
  stash = stash.filter(item => item.id !== conceptId);
  localStorage.setItem(STORAGE_KEYS.STASH, JSON.stringify(stash));
  return stash;
}

/**
 * Check if item is in stash
 */
export function isInStash(conceptId) {
  const stash = getStash();
  return stash.some(item => item.id === conceptId);
}

/**
 * Get streak data
 */
export function getStreakData() {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.STREAK);
    return data ? JSON.parse(data) : { current: 0, longest: 0, activeDays: [] };
  } catch {
    return { current: 0, longest: 0, activeDays: [] };
  }
}

/**
 * Update streak on visit
 */
export function updateStreak() {
  const today = new Date().toISOString().split('T')[0];
  const lastVisit = localStorage.getItem(STORAGE_KEYS.LAST_VISIT);
  let streakData = getStreakData();
  
  if (lastVisit === today) {
    return streakData;
  }
  
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];
  
  if (lastVisit === yesterdayStr) {
    streakData.current += 1;
  } else if (lastVisit !== today) {
    streakData.current = 1;
  }
  
  if (streakData.current > streakData.longest) {
    streakData.longest = streakData.current;
  }
  
  if (!streakData.activeDays.includes(today)) {
    streakData.activeDays.push(today);
    if (streakData.activeDays.length > 365) {
      streakData.activeDays = streakData.activeDays.slice(-365);
    }
  }
  
  localStorage.setItem(STORAGE_KEYS.STREAK, JSON.stringify(streakData));
  localStorage.setItem(STORAGE_KEYS.LAST_VISIT, today);
  
  return streakData;
}

/**
 * Get browsing history
 */
export function getHistory() {
  try {
    const history = localStorage.getItem(STORAGE_KEYS.HISTORY);
    return history ? JSON.parse(history) : [];
  } catch {
    return [];
  }
}

/**
 * Add to browsing history
 */
export function addToHistory(concept) {
  let history = getHistory();
  
  history = history.filter(item => item.id !== concept.id);
  
  history.unshift({
    id: concept.id,
    title: concept.title,
    category: concept.category,
    viewedAt: new Date().toISOString(),
  });
  
  if (history.length > 100) {
    history = history.slice(0, 100);
  }
  
  localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
  return history;
}

/**
 * Get total concepts viewed
 */
export function getTotalViewed() {
  return getHistory().length;
}

/**
 * Format relative date
 */
export function formatRelativeDate(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  return `${Math.floor(diffDays / 30)} months ago`;
}
