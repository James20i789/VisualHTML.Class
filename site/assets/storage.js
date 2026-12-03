export function readLocal(key, fallback) {
  const value = localStorage.getItem(key);
  if (value === null) return fallback;

  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

export function writeLocal(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export async function changeLocal(key, change) {
  // Serialize read-modify-write operations between tabs in browsers with Web Locks.
  if (navigator.locks) return navigator.locks.request(key, change);
  return change();
}
