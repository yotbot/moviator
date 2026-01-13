import type { SessionState, UserPreferences } from '@/types';

const SESSION_KEY = 'moviator_session';
const SESSION_EXPIRY_DAYS = 7;

export function generateSessionId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

export function createNewSession(): SessionState {
  return {
    sessionId: generateSessionId(),
    personA: null,
    personB: null,
    createdAt: new Date().toISOString()
  };
}

export function getSession(): SessionState | null {
  if (typeof window === 'undefined') return null;

  try {
    const stored = localStorage.getItem(SESSION_KEY);
    if (!stored) return null;

    const session: SessionState = JSON.parse(stored);

    // Check if session has expired
    const createdAt = new Date(session.createdAt);
    const now = new Date();
    const daysSinceCreation = (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24);

    if (daysSinceCreation > SESSION_EXPIRY_DAYS) {
      clearSession();
      return null;
    }

    return session;
  } catch (error) {
    console.error('Error reading session:', error);
    return null;
  }
}

export function saveSession(session: SessionState): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch (error) {
    console.error('Error saving session:', error);
  }
}

export function updateSession(updates: Partial<SessionState>): SessionState | null {
  const currentSession = getSession() || createNewSession();
  const updatedSession = { ...currentSession, ...updates };
  saveSession(updatedSession);
  return updatedSession;
}

export function setPersonAPreferences(preferences: UserPreferences): SessionState | null {
  return updateSession({ personA: preferences });
}

export function setPersonBPreferences(preferences: UserPreferences): SessionState | null {
  return updateSession({ personB: preferences });
}

export function clearSession(): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.removeItem(SESSION_KEY);
  } catch (error) {
    console.error('Error clearing session:', error);
  }
}

export function hasCompletedPreferences(): boolean {
  const session = getSession();
  return !!(session?.personA && session?.personB);
}

export function getOrCreateSession(): SessionState {
  return getSession() || createNewSession();
}
