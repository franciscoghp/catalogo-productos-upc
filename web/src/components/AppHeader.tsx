"use client";

import Link from "next/link";
import { clearToken, type Session } from "@/lib/session";

export function AppHeader({ session }: { session: Session }) {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/products" className="font-semibold">
          Catálogo de Productos UPC
        </Link>
        <div className="flex items-center gap-3 text-sm">
          <span className="text-slate-600">
            {session.username} · {session.role}
          </span>
          <button type="button" className="btn" onClick={clearToken}>
            Cerrar sesión
          </button>
        </div>
      </div>
    </header>
  );
}
