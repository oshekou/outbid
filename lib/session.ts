"use client";

/**
 * Who is using this device, for the Phase 1 demo.
 * Phase 2 replaces this with Supabase auth (anonymous sessions for students,
 * phone OTP for bidders, magic link for organizers). Stored in localStorage.
 */

import { useSyncExternalStore } from "react";
import { storageNamespace } from "./data/store";

export type Role = "organizer" | "student" | "business" | "bidder";

export type Viewer = {
  role: Role | null;
  studentId: string | null;
  bidderId: string | null;
  businessToken: string | null;
};

const BASE_KEY = "outbid:viewer:v1";
/** The pitch deck keeps its own viewer, like its own data (see storageNamespace). */
const key = () => BASE_KEY + storageNamespace();
const EMPTY: Viewer = { role: null, studentId: null, bidderId: null, businessToken: null };

let cache: Viewer | null = null;
let raw: string | null = null;
let cacheKey: string | null = null;
const listeners = new Set<() => void>();

function read(): Viewer {
  if (typeof window === "undefined") return EMPTY;
  let next: string | null = null;
  const k = key();
  try {
    next = window.localStorage.getItem(k);
  } catch {
    /* storage blocked */
  }
  if (cache && next === raw && k === cacheKey) return cache;
  raw = next;
  cacheKey = k;
  try {
    cache = next ? { ...EMPTY, ...(JSON.parse(next) as Partial<Viewer>) } : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache;
}

export function getViewer(): Viewer {
  return read();
}

export function setViewer(patch: Partial<Viewer>) {
  const next = { ...read(), ...patch };
  try {
    window.localStorage.setItem(key(), JSON.stringify(next));
  } catch {
    /* storage blocked: keep it in memory for this tab */
  }
  cache = next;
  raw = JSON.stringify(next);
  listeners.forEach((l) => l());
}

export function clearViewer() {
  setViewer(EMPTY);
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => e.key === key() && l();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

/** The current viewer; re-renders when it changes (in this tab or another). */
export function useViewer(): Viewer {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}
