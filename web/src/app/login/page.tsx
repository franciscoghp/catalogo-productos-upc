"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { apiFetch } from "@/lib/api";
import { saveToken, useSession } from "@/lib/session";

export default function LoginPage() {
  const router = useRouter();
  const session = useSession();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (session) router.replace("/products");
  }, [session, router]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!username.trim() || !password) {
      setError("Escribe tu usuario y tu contraseña");
      return;
    }
    setError("");
    setSending(true);
    try {
      // POST: las credenciales viajan en el body, nunca en la URL
      const { accessToken } = await apiFetch<{ accessToken: string }>(
        "/auth/login",
        { method: "POST", body: { username, password } },
      );
      saveToken(accessToken);
    } catch (cause) {
      setError((cause as Error).message);
      setSending(false);
    }
  }

  return (
    <main className="mx-auto mt-24 max-w-sm px-4">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="card space-y-4 border-t-4 border-t-blue-800"
      >
        <h1 className="title">Catálogo de Productos UPC</h1>
        <div>
          <label htmlFor="username" className="label">
            Usuario
          </label>
          <input
            id="username"
            type="email"
            autoComplete="username"
            className="input"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="password" className="label">
            Contraseña
          </label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            className="input"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </div>
        {error && (
          <p role="alert" className="alert-error">
            {error}
          </p>
        )}
        <button
          type="submit"
          className="btn btn-primary w-full justify-center"
          disabled={sending}
        >
          {sending ? "Ingresando…" : "Iniciar sesión"}
        </button>
      </form>
    </main>
  );
}
