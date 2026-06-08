/**
 * Pitchy — SPA navigation, shared state, and initialisation.
 * Hash-based routing: #home, #staff, #pitch, #games, #progress.
 * Persists stats and streak via localStorage.
 */
import { initAudio } from './audio.js';

// ── Pages ────────────────────────────────────────────────────────

/** All known page IDs — must match the id attribute in the DOM. */
const PAGE_IDS = ['home', 'staff', 'pianokey', 'pitch', 'games', 'progress'];

// ── Shared State ─────────────────────────────────────────────────

/** @type {{ currentModule: string|null, stats: object, streak: number }} */
export const state = {
  currentModule: null,
  stats: {},
  streak: 0,
};

// ── localStorage Persistence ─────────────────────────────────────

const STORAGE_KEY = 'pitchy_progress';

/**
 * Save the current state to localStorage.
 */
export function saveProgress() {
  try {
    const data = {
      stats: state.stats,
      streak: state.streak,
      currentModule: state.currentModule,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.warn('saveProgress: unable to persist state', e);
  }
}

/**
 * Load persisted state from localStorage into the shared state object.
 */
export function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const data = JSON.parse(raw);
    if (data.stats) state.stats = data.stats;
    if (data.streak !== undefined) state.streak = data.streak;
    if (data.currentModule) state.currentModule = data.currentModule;
  } catch (e) {
    console.warn('loadProgress: unable to restore state', e);
  }
}

/**
 * Update a stat counter and persist.
 * @param {string} key   — e.g. 'pitch_attempts'
 * @param {number} [by=1] — increment amount
 */
export function incrementStat(key, by = 1) {
  state.stats[key] = (state.stats[key] || 0) + by;
  saveProgress();
}

// ── Page Navigation ──────────────────────────────────────────────

/**
 * Show the page with the given id, hide all others, and update the
 * bottom navigation active state.
 * @param {string} pageId — one of PAGE_IDS
 */
export function showPage(pageId) {
  if (!PAGE_IDS.includes(pageId)) {
    console.warn(`showPage: unknown page "${pageId}"`);
    return;
  }

  // Hide all pages
  for (const id of PAGE_IDS) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('active');
  }

  // Show target
  const target = document.getElementById(pageId);
  if (target) target.classList.add('active');

  // Update nav active state
  document.querySelectorAll('.nav-item').forEach((item) => {
    const href = item.getAttribute('href') || '';
    const page = href.replace('#', '');
    item.classList.toggle('active', page === pageId);
  });

  // Update URL hash without scrolling
  if (window.location.hash !== `#${pageId}`) {
    history.pushState(null, '', `#${pageId}`);
  }
}

/**
 * Navigate to a page by reading the current hash.
 * Falls back to 'home' if the hash is unknown or missing.
 */
function navigateFromHash() {
  const hash = window.location.hash.slice(1) || 'home';
  showPage(PAGE_IDS.includes(hash) ? hash : 'home');
}

// ── AudioContext Initialisation (autoplay policy) ────────────────

let audioInitialized = false;

/**
 * Ensure the AudioContext is created on a user gesture.
 * Call this at the top of any click/touch handler that plays sound.
 */
export function ensureAudio() {
  if (audioInitialized) return;
  initAudio();
  audioInitialized = true;
}

// ── Boot ─────────────────────────────────────────────────────────

/**
 * One-time setup: route from hash, load state, attach global listeners.
 */
function boot() {
  loadProgress();

  // Initial route
  navigateFromHash();

  // Listen for hash changes
  window.addEventListener('hashchange', navigateFromHash);

  // Listen for popstate (back/forward buttons)
  window.addEventListener('popstate', navigateFromHash);

  // Global tap listener to initialise AudioContext
  document.addEventListener('click', ensureAudio, { once: true });
  document.addEventListener('touchstart', ensureAudio, { once: true });

  // Delegate navigation clicks (handles dynamic content and old-school <a>)
  document.addEventListener('click', (e) => {
    const link = e.target.closest('[href^="#"]');
    if (!link) return;
    e.preventDefault();
    const pageId = link.getAttribute('href').replace('#', '');
    if (PAGE_IDS.includes(pageId)) {
      showPage(pageId);
    }
  });

  console.log('Pitchy booted ✓');
}

// ── Start ────────────────────────────────────────────────────────

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
