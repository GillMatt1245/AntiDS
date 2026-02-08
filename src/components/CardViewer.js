/**
 * AntiDS - Card Renderer Component
 * Renders a concept with its dynamic slides
 */

import { isInStash, addToStash, removeFromStash } from '../utils/storage.js';

/**
 * Render a single slide based on its type
 */
function renderSlide(slide, index, total) {
  const slideIndicator = renderSlideIndicator(index, total);
  
  switch (slide.type) {
    case 'concept':
      return `
        <div class="card-header">
          <div class="slide-indicator">${slideIndicator}</div>
        </div>
        <div class="card-content">
          <div class="slide-type">The Concept</div>
          <h2 class="slide-title">${slide.title}</h2>
          <div class="slide-text">
            <p>${slide.content}</p>
          </div>
        </div>
      `;
      
    case 'explanation':
      return `
        <div class="card-header">
          <div class="slide-indicator">${slideIndicator}</div>
        </div>
        <div class="card-content">
          <div class="slide-type">Understanding</div>
          <h2 class="slide-title">${slide.title}</h2>
          <div class="slide-text">
            ${slide.content.split('\n\n').map(p => `<p>${p}</p>`).join('')}
          </div>
        </div>
      `;
      
    case 'example':
      return `
        <div class="card-header">
          <div class="slide-indicator">${slideIndicator}</div>
        </div>
        <div class="card-content">
          <div class="slide-type">Real-Life Example</div>
          <h2 class="slide-title">${slide.title}</h2>
          <div class="slide-text">
            ${slide.content.split('\n\n').map(p => `<p>${p}</p>`).join('')}
          </div>
        </div>
      `;
      
    case 'action':
      return `
        <div class="card-header">
          <div class="slide-indicator">${slideIndicator}</div>
        </div>
        <div class="card-content">
          <div class="slide-type">Take Action</div>
          <h2 class="slide-title">${slide.title}</h2>
          <ul class="action-list">
            ${slide.steps.map((step, i) => `
              <li class="action-item">
                <span class="action-number">${i + 1}</span>
                <span class="action-text">${step}</span>
              </li>
            `).join('')}
          </ul>
        </div>
      `;
      
    case 'takeaway':
      return `
        <div class="card-header">
          <div class="slide-indicator">${slideIndicator}</div>
        </div>
        <div class="card-content">
          <div class="slide-type">Key Takeaway</div>
          <h2 class="slide-title">${slide.title}</h2>
          <div class="quote-block">
            <p class="quote-text">"${slide.quote}"</p>
            <p class="quote-author">- ${slide.quoteAuthor}</p>
          </div>
        </div>
      `;
      
    case 'reflection':
      return `
        <div class="card-header">
          <div class="slide-indicator">${slideIndicator}</div>
        </div>
        <div class="card-content">
          <div class="slide-type">Reflection</div>
          <h2 class="slide-title">${slide.title}</h2>
          <div class="slide-text">
            ${slide.content.split('\n\n').map(p => `<p>${p}</p>`).join('')}
          </div>
        </div>
      `;
      
    default:
      return `
        <div class="card-header">
          <div class="slide-indicator">${slideIndicator}</div>
        </div>
        <div class="card-content">
          <div class="slide-text">
            <p>${slide.content || ''}</p>
          </div>
        </div>
      `;
  }
}

/**
 * Render slide indicator dots
 */
function renderSlideIndicator(current, total) {
  let dots = '';
  for (let i = 0; i < total; i++) {
    dots += `<span class="slide-dot ${i === current ? 'active' : ''}"></span>`;
  }
  return dots;
}

/**
 * Icons as SVG strings
 */
const icons = {
  bookmark: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
    <path stroke-linecap="round" stroke-linejoin="round" d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0z" />
  </svg>`,
  bookmarkFilled: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
    <path fill-rule="evenodd" d="M6.32 2.577a49.255 49.255 0 0111.36 0c1.497.174 2.57 1.46 2.57 2.93V21a.75.75 0 01-1.085.67L12 18.089l-7.165 3.583A.75.75 0 013.75 21V5.507c0-1.47 1.073-2.756 2.57-2.93z" clip-rule="evenodd" />
  </svg>`,
  share: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
    <path stroke-linecap="round" stroke-linejoin="round" d="M7.217 10.907a2.25 2.25 0 100 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186l9.566-5.314m-9.566 7.5l9.566 5.314m0 0a2.25 2.25 0 103.935 2.186 2.25 2.25 0 00-3.935-2.186zm0-12.814a2.25 2.25 0 103.933-2.185 2.25 2.25 0 00-3.933 2.185z" />
  </svg>`,
  book: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
    <path stroke-linecap="round" stroke-linejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
  </svg>`,
  chevronUp: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" width="20" height="20">
    <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 15.75l7.5-7.5 7.5 7.5" />
  </svg>`,
};

/**
 * Create and render a concept card viewer
 */
export function createCardViewer(concept, container) {
  let currentSlide = 0;
  const totalSlides = concept.slides.length;
  let touchStartY = 0;
  let touchEndY = 0;
  let isSaved = isInStash(concept.id);
  
  function render() {
    const slide = concept.slides[currentSlide];
    const isFirstSlide = currentSlide === 0;
    const isLastSlide = currentSlide === totalSlides - 1;
    
    container.innerHTML = `
      <div class="card-stack">
        <div class="concept-card active" data-slide="${currentSlide}">
          <div class="card-category ${concept.category}">${concept.category}</div>
          <div class="card-inner">
            ${renderSlide(slide, currentSlide, totalSlides)}
            
            <div class="card-footer">
              <div class="card-source">
                ${icons.book}
                <span>${concept.source.book} - ${concept.source.author}</span>
              </div>
              <div class="card-actions-inline">
                <button class="action-btn ${isSaved ? 'saved' : ''}" data-action="save">
                  ${isSaved ? icons.bookmarkFilled : icons.bookmark}
                  <span>${isSaved ? 'Saved' : 'Save'}</span>
                </button>
                <button class="action-btn" data-action="share">
                  ${icons.share}
                  <span>Share</span>
                </button>
              </div>
            </div>
          </div>
          
          ${!isLastSlide ? `
            <div class="swipe-hint">
              ${icons.chevronUp}
              <span>Swipe up to continue</span>
            </div>
          ` : ''}
        </div>
      </div>
    `;
    
    setupEventListeners();
  }
  
  function setupEventListeners() {
    const cardStack = container.querySelector('.card-stack');
    
    cardStack.addEventListener('touchstart', (e) => {
      touchStartY = e.changedTouches[0].screenY;
    }, { passive: true });
    
    cardStack.addEventListener('touchend', (e) => {
      touchEndY = e.changedTouches[0].screenY;
      handleSwipe();
    }, { passive: true });
    
    cardStack.addEventListener('wheel', (e) => {
      if (e.deltaY > 0) {
        nextSlide();
      } else if (e.deltaY < 0) {
        prevSlide();
      }
    }, { passive: true });
    
    const saveBtn = container.querySelector('[data-action="save"]');
    if (saveBtn) {
      saveBtn.addEventListener('click', toggleSave);
    }
    
    const shareBtn = container.querySelector('[data-action="share"]');
    if (shareBtn) {
      shareBtn.addEventListener('click', handleShare);
    }
  }
  
  function handleSwipe() {
    const swipeThreshold = 50;
    const diff = touchStartY - touchEndY;
    
    if (diff > swipeThreshold) {
      nextSlide();
    } else if (diff < -swipeThreshold) {
      prevSlide();
    }
  }
  
  function nextSlide() {
    if (currentSlide < totalSlides - 1) {
      currentSlide++;
      animateSlideChange('up');
    }
  }
  
  function prevSlide() {
    if (currentSlide > 0) {
      currentSlide--;
      animateSlideChange('down');
    }
  }
  
  function animateSlideChange(direction) {
    const card = container.querySelector('.concept-card');
    card.style.transition = 'transform 0.3s ease, opacity 0.3s ease';
    card.style.transform = direction === 'up' ? 'translateY(-20px)' : 'translateY(20px)';
    card.style.opacity = '0';
    
    setTimeout(() => {
      render();
    }, 150);
  }
  
  function toggleSave() {
    if (isSaved) {
      removeFromStash(concept.id);
      isSaved = false;
    } else {
      addToStash(concept);
      isSaved = true;
    }
    render();
  }
  
  function handleShare() {
    if (navigator.share) {
      navigator.share({
        title: concept.title,
        text: `${concept.title} - ${concept.source.author}`,
        url: window.location.href,
      }).catch(() => {});
    } else {
      const text = `${concept.title} - ${concept.source.author}`;
      navigator.clipboard.writeText(text).then(() => {
        alert('Copied to clipboard!');
      });
    }
  }
  
  render();
  
  return {
    nextSlide,
    prevSlide,
    getCurrentSlide: () => currentSlide,
    getTotalSlides: () => totalSlides,
  };
}
