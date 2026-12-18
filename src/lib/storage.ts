"use client";
import { useEffect, useState } from "react";
export function readLocal<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(`creators:v1:${key}`);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}
export function writeLocal<T>(key: string, value: T) {
  try {
    localStorage.setItem(`creators:v1:${key}`, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
export function useLocalState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setValue(readLocal(key, initial));
    setReady(true);
  }, [key]);
  useEffect(() => {
    if (ready) writeLocal(key, value);
  }, [key, value, ready]);
  return [value, setValue, ready] as const;
}
export type Profile = {
  firstName: string;
  lastName: string;
  username: string;
  avatar?: string;
  color?: string;
  font?: string;
};
export const defaultProfile: Profile = {
  firstName: "Karina",
  lastName: "Dang",
  username: "aanya",
};
