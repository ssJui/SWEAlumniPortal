import { INITIAL_USERS } from '../data/users';
import { INITIAL_PROFILES } from '../data/profiles';
import { INITIAL_MENTORSHIPS } from '../data/mentorships';
import { INITIAL_JOBS } from '../data/jobs';
import { INITIAL_EVENTS, INITIAL_EVENT_REGISTRATIONS } from '../data/events';
import { INITIAL_ANNOUNCEMENTS } from '../data/announcements';
import { INITIAL_MODERATION_QUEUE, INITIAL_PORTAL_CONTENT } from '../data/moderation';

const STORAGE_KEY = 'swe_alumni_portal_store_v1';

const clone = (value) => JSON.parse(JSON.stringify(value));

const getInitialState = () => ({
  users: clone(INITIAL_USERS),
  profiles: clone(INITIAL_PROFILES),
  mentorships: clone(INITIAL_MENTORSHIPS),
  jobs: clone(INITIAL_JOBS),
  events: clone(INITIAL_EVENTS),
  eventRegistrations: clone(INITIAL_EVENT_REGISTRATIONS),
  announcements: clone(INITIAL_ANNOUNCEMENTS),
  moderationQueue: clone(INITIAL_MODERATION_QUEUE),
  portalContent: clone(INITIAL_PORTAL_CONTENT),
});

let memoryStore = null;

export function getStore() {
  if (memoryStore) return memoryStore;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      memoryStore = JSON.parse(saved);
      return memoryStore;
    }
  } catch {
    // Fallback to in-memory store if storage is unavailable
  }
  memoryStore = getInitialState();
  saveStore();
  return memoryStore;
}

export function saveStore() {
  if (!memoryStore) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryStore));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetStore() {
  memoryStore = getInitialState();
  saveStore();
  return memoryStore;
}

export function simulateRequest(result, delayMs = 80) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(clone(result)), delayMs);
  });
}

export function generateId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export function todayIso() {
  return new Date().toISOString().slice(0, 10);
}
