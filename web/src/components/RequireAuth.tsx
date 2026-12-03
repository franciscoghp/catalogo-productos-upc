"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useSession } from "@/lib/session";
import { AppHeader } from "./AppHeader";

/** Sin sesión (nunca iniciada, cerrada o rechazada) se vuelve al login. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const session = useSession();
  const router = useRouter();

  useEffect(() => {
    if (session === null) router.replace("/login");
  }, [session, router]);

  if (!session) return <p className="p-8 text-sm">Cargando…</p>;

  return (
    <>
      <AppHeader session={session} />
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
    </>
  );
}
