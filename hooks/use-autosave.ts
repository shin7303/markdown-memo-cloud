"use client";
import { useCallback, useEffect, useReducer, useRef } from "react";

export type SaveState = "saved" | "dirty" | "saving" | "error" | "conflict" | "offline";
type State = { status: SaveState; version: number; message?: string };
function reducer(
  state: State,
  action: { type: SaveState; version?: number; message?: string },
): State {
  return { status: action.type, version: action.version ?? state.version, message: action.message };
}
export function useAutosave({
  noteId,
  title,
  contentMd,
  version,
  onSaved,
  onConflict,
}: {
  noteId: string;
  title: string;
  contentMd: string;
  version: number;
  onSaved: (version: number) => void;
  onConflict: () => void;
}) {
  const [state, dispatch] = useReducer(reducer, { status: "saved", version });
  const lastSaved = useRef({ title, contentMd });
  const versionRef = useRef(version);
  const requestRef = useRef(0);
  useEffect(() => {
    versionRef.current = version;
  }, [version]);
  const save = useCallback(async () => {
    if (lastSaved.current.title === title && lastSaved.current.contentMd === contentMd) return;
    if (!navigator.onLine) {
      dispatch({ type: "offline" });
      return;
    }
    const requestId = ++requestRef.current;
    dispatch({ type: "saving" });
    try {
      const response = await fetch(`/api/notes/${noteId}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          title,
          contentMd,
          expectedVersion: versionRef.current,
          clientMutationId: crypto.randomUUID(),
        }),
      });
      if (response.status === 409) {
        dispatch({ type: "conflict" });
        onConflict();
        return;
      }
      if (!response.ok) {
        dispatch({ type: "error" });
        return;
      }
      const { data } = await response.json();
      if (requestId < requestRef.current) return;
      versionRef.current = data.version;
      lastSaved.current = { title, contentMd };
      dispatch({ type: "saved", version: data.version });
      onSaved(data.version);
    } catch {
      dispatch({ type: "offline" });
    }
  }, [noteId, title, contentMd, onSaved, onConflict]);
  useEffect(() => {
    if (lastSaved.current.title === title && lastSaved.current.contentMd === contentMd) return;
    dispatch({ type: "dirty" });
    const timer = window.setTimeout(() => void save(), 800);
    return () => window.clearTimeout(timer);
  }, [title, contentMd, save]);
  useEffect(() => {
    const prevent = (event: BeforeUnloadEvent) => {
      if (["dirty", "saving", "error", "offline"].includes(state.status)) {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", prevent);
    return () => window.removeEventListener("beforeunload", prevent);
  }, [state.status]);
  return { state, save };
}
