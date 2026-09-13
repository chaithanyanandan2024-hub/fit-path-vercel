const KEY = "fitpath.v1";

export function readJson<T>(fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeJson<T>(value: T) {
  window.localStorage.setItem(KEY, JSON.stringify(value));
}

export type Store = {
  users: { email: string; passwordHash: string; createdAt: string }[];
  sessionEmail: string | null;
  profiles: Record<string, unknown>;
  plans: Record<string, unknown>;
  progress: Record<string, unknown>;
};

export const emptyStore: Store = {
  users: [],
  sessionEmail: null,
  profiles: {},
  plans: {},
  progress: {},
};

export function getStore(): Store {
  return readJson<Store>(emptyStore);
}

export function saveStore(store: Store) {
  writeJson(store);
}
