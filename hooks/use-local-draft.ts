"use client";
import { useEffect } from "react";
export type Draft = { title: string; contentMd: string; baseVersion: number; savedAt: string };
export const draftKey = (userId: string, noteId: string) => `mmc:draft:${userId}:${noteId}`;
export function readDraft(userId: string, noteId: string): Draft | null {
  try {
    const raw = localStorage.getItem(draftKey(userId, noteId));
    return raw ? (JSON.parse(raw) as Draft) : null;
  } catch {
    return null;
  }
}
export function clearDraft(userId: string, noteId: string) {
  try {
    localStorage.removeItem(draftKey(userId, noteId));
  } catch {}
}
export function useLocalDraft(
  userId: string,
  noteId: string,
  draft: Omit<Draft, "savedAt">,
  dirty: boolean,
  onError: () => void,
) {
  useEffect(() => {
    if (!dirty) return;
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem(
          draftKey(userId, noteId),
          JSON.stringify({ ...draft, savedAt: new Date().toISOString() }),
        );
      } catch {
        onError();
      }
    }, 300);
    return () => window.clearTimeout(timer);
  }, [userId, noteId, draft, dirty, onError]);
}
