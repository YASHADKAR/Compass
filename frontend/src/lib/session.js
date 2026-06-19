// Persistent anonymous session id stored in localStorage.
// Used for grouping all of a user's logged decisions.

const KEY = "compass_session_id";

function uuid() {
  // RFC4122-ish v4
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
  }
  return id;
}

export function resetSession() {
  if (typeof window !== "undefined") window.localStorage.removeItem(KEY);
}
