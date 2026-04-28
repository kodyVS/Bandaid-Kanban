export const USERS: Record<string, string> = {
  Kody: "preview2026",
  Linda: "preview2026",
  Rachel: "preview2026",
};

export const USER_NAMES = Object.keys(USERS);

const USER_KEY = "bandaid-kanban-user";

export function checkCredentials(name: string, pass: string): string | null {
  const match = USER_NAMES.find(
    (u) => u.toLowerCase() === name.trim().toLowerCase(),
  );
  if (!match) return null;
  if (USERS[match] !== pass) return null;
  return match;
}

export function isAuthed(): boolean {
  if (typeof window === "undefined") return false;
  const u = window.localStorage.getItem(USER_KEY);
  return !!u && USER_NAMES.includes(u);
}

export function getCurrentUser(): string | null {
  if (typeof window === "undefined") return null;
  const u = window.localStorage.getItem(USER_KEY);
  return u && USER_NAMES.includes(u) ? u : null;
}

export function setCurrentUser(name: string) {
  window.localStorage.setItem(USER_KEY, name);
}

export function clearAuthed() {
  window.localStorage.removeItem(USER_KEY);
  // Clean up any legacy auth flag from earlier versions
  window.localStorage.removeItem("bandaid-kanban-auth");
}
