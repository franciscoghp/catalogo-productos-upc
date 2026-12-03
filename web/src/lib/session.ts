"use client";

import { useSyncExternalStore } from "react";
import type { Role } from "./types";

/*
 * El enunciado exige localStorage. Riesgo: un script inyectado (XSS) podría
 * leerlo. Se mitiga con expiración y sin insertar HTML sin escapar.
 */
const TOKEN_KEY = "catalogo.token";
const listeners = new Set<() => void>();

export interface Session {
  username: string;
  role: Role;
}

interface Payload extends Session {
  exp?: number;
}

/** Lee el contenido del JWT para la interfaz; quien lo valida es la API. */
function decode(token: string): Payload | null {
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(base64)) as Payload;
  } catch {
    return null;
  }
}

export function getToken(): string | null {
  const token = localStorage.getItem(TOKEN_KEY);
  const payload = token ? decode(token) : null;
  if (!payload) return null;
  const expired = payload.exp !== undefined && payload.exp * 1000 < Date.now();
  return expired ? null : token;
}

function notify(): void {
  listeners.forEach((listener) => listener());
}

export function saveToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
  notify();
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
  notify();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  // "storage" avisa de cambios hechos en otras pestañas
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/** undefined: aún no se sabe (render en servidor); null: sin sesión. */
export function useSession(): Session | null | undefined {
  const token = useSyncExternalStore(subscribe, getToken, () => undefined);
  if (token === null || token === undefined) return token;
  const { username, role } = decode(token)!;
  return { username, role };
}
