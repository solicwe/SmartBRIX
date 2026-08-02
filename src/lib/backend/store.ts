// Thin wrapper over localStorage so the rest of the app never touches raw keys
// or has to think about JSON parsing and quota errors.
//
// Everything lives under one prefix, which makes a full reset a single call and
// keeps us from colliding with anything else served from the same origin.

const PREFIX = 'smartbrix';
const VERSION = 1;

const keyFor = (name: string) => `${PREFIX}.v${VERSION}.${name}`;

export const read = <T>(name: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(keyFor(name));
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    // Corrupted or unreadable entry should not take the whole app down.
    return fallback;
  }
};

export const write = <T>(name: string, value: T) => {
  try {
    localStorage.setItem(keyFor(name), JSON.stringify(value));
    return true;
  } catch {
    // Private browsing and a full quota both land here.
    return false;
  }
};

export const remove = (name: string) => {
  try {
    localStorage.removeItem(keyFor(name));
  } catch {
    // Nothing useful to do if storage is unavailable.
  }
};

export const clearAll = () => {
  try {
    const doomed = Object.keys(localStorage).filter((k) => k.startsWith(`${PREFIX}.`));
    doomed.forEach((k) => localStorage.removeItem(k));
  } catch {
    // Same as above.
  }
};
