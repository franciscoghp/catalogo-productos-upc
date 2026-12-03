"use client";

import type { ReactNode } from "react";
import { useSession, type Session } from "@/lib/session";

/** Comodidad de interfaz: el permiso real lo impone la API con un 403. */
export function AdminOnly({
  children,
}: {
  children: (session: Session) => ReactNode;
}) {
  const session = useSession();
  if (session?.role !== "admin") {
    return <p className="alert-error">Tu rol solo permite consultar.</p>;
  }
  return children(session);
}
