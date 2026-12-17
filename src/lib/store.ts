import { useSyncExternalStore } from "react";

import { SEED } from "./seed";
import type { Db, User } from "./types";

// Data demo disimpan di LocalStorage browser (tanpa backend).
const DB_KEY = "brewmate_db_v1";
const SESSION_KEY = "brewmate_session_v1";

let cache: Db | null = null;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function readDb(): Db {
  if (cache) return cache;
  if (typeof window === "undefined") return SEED;
  try {
    const raw = window.localStorage.getItem(DB_KEY);
    if (raw) {
      cache = { ...SEED, ...(JSON.parse(raw) as Partial<Db>) };
    } else {
      cache = SEED;
      window.localStorage.setItem(DB_KEY, JSON.stringify(SEED));
    }
  } catch {
    cache = SEED;
  }
  return cache;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === DB_KEY) cache = null;
    if (e.key === DB_KEY || e.key === SESSION_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function updateDb(fn: (db: Db) => Db) {
  cache = fn(readDb());
  try {
    window.localStorage.setItem(DB_KEY, JSON.stringify(cache));
  } catch {
    // penyimpanan penuh atau diblokir: data tetap ada selama halaman terbuka
  }
  emit();
}

export function useDb(): Db {
  return useSyncExternalStore(subscribe, readDb, () => SEED);
}

function readSession(): string | null {
  try {
    return window.localStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

export function useCurrentUser(): User | null {
  const db = useDb();
  const id = useSyncExternalStore(subscribe, readSession, () => null);
  return db.users.find((u) => u.id === id) ?? null;
}

function setSession(id: string | null) {
  try {
    if (id) window.localStorage.setItem(SESSION_KEY, id);
    else window.localStorage.removeItem(SESSION_KEY);
  } catch {
    // abaikan
  }
  emit();
}

export function newId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

type AuthResult = { ok: true; user: User } | { ok: false; error: string };

export function login(email: string, password: string): AuthResult {
  const user = readDb().users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  if (!user || user.password !== password) {
    return { ok: false, error: "Email atau kata sandi salah." };
  }
  setSession(user.id);
  return { ok: true, user };
}

export function register(name: string, email: string, password: string): AuthResult {
  const cleanEmail = email.trim().toLowerCase();
  if (name.trim().length < 2) return { ok: false, error: "Nama minimal 2 karakter." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { ok: false, error: "Format email tidak valid." };
  }
  if (password.length < 6) return { ok: false, error: "Kata sandi minimal 6 karakter." };
  if (readDb().users.some((u) => u.email.toLowerCase() === cleanEmail)) {
    return { ok: false, error: "Email sudah terdaftar. Silakan masuk." };
  }
  const user: User = { id: newId("u"), name: name.trim(), email: cleanEmail, password, role: "client" };
  updateDb((db) => ({ ...db, users: [...db.users, user] }));
  setSession(user.id);
  return { ok: true, user };
}

export function logout() {
  setSession(null);
}

export function toggleFavorite(userId: string, recipeId: string): boolean {
  const exists = readDb().favorites.some((f) => f.userId === userId && f.recipeId === recipeId);
  updateDb((db) => ({
    ...db,
    favorites: exists
      ? db.favorites.filter((f) => !(f.userId === userId && f.recipeId === recipeId))
      : [...db.favorites, { userId, recipeId }],
  }));
  return !exists;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

export function linesToList(text: string): string[] {
  return text
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
}
