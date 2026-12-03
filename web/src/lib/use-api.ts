"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "./api";

interface State<T> {
  path?: string;
  data?: T;
  error?: string;
}

/** Consulta GET. Con path null no pide nada. */
export function useApi<T>(path: string | null) {
  const [state, setState] = useState<State<T>>({});
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (path === null) return;
    let active = true;
    apiFetch<T>(path).then(
      (data) => active && setState({ path, data }),
      (error: Error) => active && setState({ path, error: error.message }),
    );
    return () => {
      active = false;
    };
  }, [path, version]);

  // La respuesta de una ruta anterior no se muestra como si fuera de la actual
  const current: State<T> = state.path === path ? state : {};
  return {
    data: current.data,
    error: current.error,
    reload: () => setVersion((value) => value + 1),
  };
}
