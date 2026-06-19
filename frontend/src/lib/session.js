// Persistent session id stored in localStorage.
// Pre-login: an anonymous UUID. Post-login: the user_id from the backend so
// all subsequent decision/compass calls scope to the authenticated user.

const KEY = "compass_session_id";
const ANON_FLAG = "compass_session_anon";

function uuid() {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function getSessionId() {
  if (typeof window === "undefined") return "anon";
  let id = window.localStorage.getItem(KEY);
  if (!id) {
    id = uuid();
    window.localStorage.setItem(KEY, id);
    window.localStorage.setItem(ANON_FLAG, "1");
  }
  return id;
}

export function isAnonymousSession() {
  if (typeof window === "undefined") return true;
  return window.localStorage.getItem(ANON_FLAG) === "1";
}

export function getAnonSessionForMigration() {
  if (typeof window === "undefined") return null;
  return isAnonymousSession() ? window.localStorage.getItem(KEY) : null;
}

export function setUserSession(userId) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, userId);
  window.localStorage.removeItem(ANON_FLAG);
}

export function resetSession() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(KEY);
  window.localStorage.removeItem(ANON_FLAG);
}
