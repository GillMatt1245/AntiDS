/**
 * AntiDS - Main Application Entry Point
 * A TikTok-style learning app for daily wisdom
 */

import { concepts, categories, getTodaysConcept, getConceptsByCategory } from './data/concepts.js';
import { createCardViewer } from './components/CardViewer.js';
import { 
  getStash, 
  getStreakData, 
  updateStreak, 
  addToHistory,
  getHistory,
  formatRelativeDate,
  getTotalViewed 
} from './utils/storage.js';

// Navigation icons as SVG
const navIcons = {
  home: `<svg class="nav-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
    <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
  </svg>`,
  explore: `<svg class="nav-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
    <path stroke-linecap="round" stroke-linejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" />
  </svg>`,
  stash: `<svg class="nav-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
    <path stroke-linecap="round" stroke-linejoin="round" d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0z" />
  </svg>`,
  profile: `<svg class="nav-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
    <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
  </svg>`,
  flame: `<svg class="streak-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="16" height="16">
    <path fill-rule="evenodd" d="M12.963 2.286a.75.75 0 00-1.071-.136 9.742 9.742 0 00-3.539 6.177A7.547 7.547 0 016.648 6.61a.75.75 0 00-1.152.082A9 9 0 1015.68 4.534a7.46 7.46 0 01-2.717-2.248zM15.75 14.25a3.75 3.75 0 11-7.313-1.172c.628.465 1.35.81 2.133 1a5.99 5.99 0 011.925-3.545 3.75 3.75 0 013.255 3.717z" clip-rule="evenodd" />
  </svg>`,
  bookmarkEmpty: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" width="64" height="64">
    <path stroke-linecap="round" stroke-linejoin="round" d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0z" />
  </svg>`,
};

// Application state
let currentPage = 'home';
let currentConcept = null;
let cardViewer = null;

/**
 * Initialize the application
 */
function init() {
  // Update streak on app open
  updateStreak();
  
  // Get today's concept
  currentConcept = getTodaysConcept();
  
  // Add to history
  addToHistory(currentConcept);
  
  // Render the app
  renderApp();
  
  // Setup navigation
  setupNavigation();
}

/**
 * Main app render function
 */
function renderApp() {
  const app = document.getElementById('app');
  const streakData = getStreakData();
  
  app.innerHTML = `
    <div class="app-container">
      <!-- Header -->
      <header class="app-header">
        <div class="header-content">
          <h1 class="header-title">AntiDS</h1>
          <div class="header-streak">
            ${navIcons.flame}
            <span class="streak-count">${streakData.current} day${streakData.current !== 1 ? 's' : ''}</span>
          </div>
        </div>
      </header>
      
      <!-- Main Content -->
      <main class="main-content">
        <!-- Home Page - Card Viewer -->
        <div id="page-home" class="page ${currentPage === 'home' ? 'active' : ''}">
          <div class="card-viewer" id="card-viewer"></div>
        </div>
        
        <!-- Explore Page -->
        <div id="page-explore" class="page explore-page ${currentPage === 'explore' ? 'active' : ''}">
          ${renderExplorePage()}
        </div>
        
        <!-- Stash Page -->
        <div id="page-stash" class="page stash-page ${currentPage === 'stash' ? 'active' : ''}">
          ${renderStashPage()}
        </div>
        
        <!-- Profile Page -->
        <div id="page-profile" class="page profile-page ${currentPage === 'profile' ? 'active' : ''}">
          ${renderProfilePage()}
        </div>
      </main>
      
      <!-- Bottom Navigation -->
      <nav class="bottom-nav">
        <div class="nav-content">
          <button class="nav-item ${currentPage === 'home' ? 'active' : ''}" data-page="home">
            ${navIcons.home}
            <span>Today</span>
          </button>
          <button class="nav-item ${currentPage === 'explore' ? 'active' : ''}" data-page="explore">
            ${navIcons.explore}
            <span>Explore</span>
          </button>
          <button class="nav-item ${currentPage === 'stash' ? 'active' : ''}" data-page="stash">
            ${navIcons.stash}
            <span>Stash</span>
          </button>
          <button class="nav-item ${currentPage === 'profile' ? 'active' : ''}" data-page="profile">
            ${navIcons.profile}
            <span>Profile</span>
          </button>
        </div>
      </nav>
    </div>
  `;
  
  // Initialize card viewer if on home page
  if (currentPage === 'home') {
    const cardContainer = document.getElementById('card-viewer');
    cardViewer = createCardViewer(currentConcept, cardContainer);
  }
  
  // Setup category card clicks
  setupCategoryClicks();
  
  // Setup stash item clicks
  setupStashClicks();
}

/**
 * Render explore page content
 */
function renderExplorePage() {
  const categoryCards = categories.map(cat => {
    const count = getConceptsByCategory(cat.id).length;
    return `
      <div class="category-card" data-category="${cat.id}">
        <div class="category-icon" style="background: ${cat.color}20; color: ${cat.color};">
          ${getCategoryEmoji(cat.id)}
        </div>
        <div class="category-name">${cat.name}</div>
        <div class="category-count">${count} concepts</div>
      </div>
    `;
  }).join('');
  
  return `
    <h2 class="section-title">Categories</h2>
    <div class="category-grid">
      ${categoryCards}
    </div>
    
    <h2 class="section-title">Recent History</h2>
    ${renderHistoryList()}
  `;
}

/**
 * Render stash page content
 */
function renderStashPage() {
  const stash = getStash();
  
  if (stash.length === 0) {
    return `
      <div class="stash-empty">
        ${navIcons.bookmarkEmpty}
        <h3 class="stash-empty-title">Your stash is empty</h3>
        <p class="stash-empty-text">Save your favorite wisdom by tapping the bookmark icon on any card.</p>
      </div>
    `;
  }
  
  const items = stash.map(item => `
    <div class="stash-item" data-concept-id="${item.id}">
      <div class="stash-item-header">
        <span class="stash-item-title">${item.title}</span>
        <span class="stash-item-date">${formatRelativeDate(item.savedAt)}</span>
      </div>
      <div class="stash-item-preview">
        <span class="card-category ${item.category}" style="font-size: 10px; padding: 2px 8px;">${item.category}</span>
        ${item.source.author}
      </div>
    </div>
  `).join('');
  
  return `
    <h2 class="section-title">Saved Wisdom (${stash.length})</h2>
    <div class="stash-list">
      ${items}
    </div>
  `;
}

/**
 * Render profile page content
 */
function renderProfilePage() {
  const streakData = getStreakData();
  const totalViewed = getTotalViewed();
  const stashCount = getStash().length;
  
  // Generate calendar days
  const today = new Date();
  const currentMonth = today.toLocaleString('default', { month: 'long', year: 'numeric' });
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
  const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);
  const startPadding = firstDay.getDay();
  
  let calendarDays = '';
  
  // Day labels
  const dayLabels = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  calendarDays += dayLabels.map(d => `<div class="calendar-day-label">${d}</div>`).join('');
  
  // Empty days before first
  for (let i = 0; i < startPadding; i++) {
    calendarDays += '<div class="calendar-day" style="opacity: 0;"></div>';
  }
  
  // Actual days
  for (let day = 1; day <= lastDay.getDate(); day++) {
    const dateStr = new Date(today.getFullYear(), today.getMonth(), day).toISOString().split('T')[0];
    const isActive = streakData.activeDays.includes(dateStr);
    const isToday = day === today.getDate();
    
    calendarDays += `
      <div class="calendar-day ${isActive ? 'active' : ''} ${isToday ? 'today' : ''}">
        ${day}
      </div>
    `;
  }
  
  return `
    <div class="profile-header">
      <div class="profile-avatar">W</div>
      <h2 class="profile-name">Wisdom Seeker</h2>
      <p class="profile-subtitle">Learning every day</p>
    </div>
    
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-value">${streakData.current}</div>
        <div class="stat-label">Current Streak</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">${totalViewed}</div>
        <div class="stat-label">Concepts Read</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">${stashCount}</div>
        <div class="stat-label">Saved</div>
      </div>
    </div>
    
    <div class="streak-calendar">
      <div class="calendar-header">
        <span class="calendar-title">Activity</span>
        <span class="calendar-month">${currentMonth}</span>
      </div>
      <div class="calendar-grid">
        ${calendarDays}
      </div>
    </div>
  `;
}

/**
 * Render history list
 */
function renderHistoryList() {
  const history = getHistory().slice(0, 5);
  
  if (history.length === 0) {
    return '<p style="color: var(--color-text-tertiary); font-size: 14px;">No reading history yet.</p>';
  }
  
  return `
    <div class="stash-list">
      ${history.map(item => `
        <div class="stash-item" data-concept-id="${item.id}">
          <div class="stash-item-header">
            <span class="stash-item-title">${item.title}</span>
            <span class="stash-item-date">${formatRelativeDate(item.viewedAt)}</span>
          </div>
          <div class="stash-item-preview">
            <span class="card-category ${item.category}" style="font-size: 10px; padding: 2px 8px;">${item.category}</span>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

/**
 * Get category visual indicator (using letters instead of emojis)
 */
function getCategoryEmoji(categoryId) {
  const indicators = {
    'stoicism': 'S',
    'philosophy': 'P',
    'strategy': 'T',
    'self-growth': 'G',
    'religion': 'R',
    'history': 'H',
    'productivity': 'X',
  };
  return `<span style="font-weight: 700; font-size: 18px;">${indicators[categoryId] || '?'}</span>`;
}

/**
 * Setup navigation event listeners
 */
function setupNavigation() {
  document.addEventListener('click', (e) => {
    const navItem = e.target.closest('.nav-item');
    if (navItem) {
      const page = navItem.dataset.page;
      if (page && page !== currentPage) {
        currentPage = page;
        renderApp();
        setupNavigation();
      }
    }
  });
}

/**
 * Setup category card click handlers
 */
function setupCategoryClicks() {
  document.querySelectorAll('.category-card').forEach(card => {
    card.addEventListener('click', () => {
      const categoryId = card.dataset.category;
      const categoryConcepts = getConceptsByCategory(categoryId);
      
      if (categoryConcepts.length > 0) {
        currentConcept = categoryConcepts[Math.floor(Math.random() * categoryConcepts.length)];
        addToHistory(currentConcept);
        currentPage = 'home';
        renderApp();
        setupNavigation();
      }
    });
  });
}

/**
 * Setup stash/history item click handlers
 */
function setupStashClicks() {
  document.querySelectorAll('.stash-item').forEach(item => {
    item.addEventListener('click', () => {
      const conceptId = item.dataset.conceptId;
      const concept = concepts.find(c => c.id === conceptId);
      
      if (concept) {
        currentConcept = concept;
        currentPage = 'home';
        renderApp();
        setupNavigation();
      }
    });
  });
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', init);

// Also handle if DOMContentLoaded already fired
if (document.readyState !== 'loading') {
  init();
}
