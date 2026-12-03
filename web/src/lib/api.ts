import { clearToken, getToken } from "./session";

export const API_URL = process.env.NEXT_PUBLIC_API_URL!;

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
}

interface ErrorBody {
  message?: string | string[];
  errorId?: string;
}

function describe({ message, errorId }: ErrorBody, status: number): string {
  const text = Array.isArray(message) ? message.join(". ") : message;
  const reference = errorId ? ` (referencia ${errorId})` : "";
  return `${text ?? `Error ${status}`}${reference}`;
}

/** Única puerta de salida hacia la API. El token viaja en Authorization. */
export async function apiFetch<T>(
  path: string,
  { method = "GET", body }: RequestOptions = {},
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
    });
  } catch {
    throw new ApiError(0, `No se pudo conectar con la API en ${API_URL}`);
  }

  const data: unknown = await response.json().catch(() => ({}));
  if (!response.ok) {
    // Token rechazado: se descarta y la interfaz vuelve al login
    if (response.status === 401 && token) clearToken();
    throw new ApiError(
      response.status,
      describe(data as ErrorBody, response.status),
    );
  }
  return data as T;
}
