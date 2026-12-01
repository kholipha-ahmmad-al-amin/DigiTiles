"use client";

import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "digitiles:pins:v1";
const EVENT = "digitiles:pins-changed";

function readPins(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export function usePins() {
  const [pins, setPins] = useState<string[]>([]);

  useEffect(() => {
    setPins(readPins());
    const onChange = () => setPins(readPins());
    window.addEventListener(EVENT, onChange);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener(EVENT, onChange);
      window.removeEventListener("storage", onChange);
    };
  }, []);

  const togglePin = useCallback((id: string) => {
    const current = readPins();
    const next = current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id];
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
    window.dispatchEvent(new Event(EVENT));
  }, []);

  const isPinned = useCallback((id: string) => pins.includes(id), [pins]);

  return { pins, isPinned, togglePin };
}
