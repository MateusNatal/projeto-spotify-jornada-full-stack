import { localGet, NOT_FOUND } from "./localData.js";

const API_URL = (import.meta.env.VITE_API_URL ?? "/api").replace(/\/$/, "");
const TIMEOUT_MS = 6000;

export class NotFoundError extends Error {
  constructor(path) {
    super(`Não encontrado: ${path}`);
    this.name = "NotFoundError";
  }
}

const cache = new Map();
// Depois que a API falha uma vez, não esperamos o timeout de novo em cada página.
let apiAvailable = import.meta.env.VITE_API_URL !== "";

async function fetchFromApi(path) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(API_URL + path, { signal: controller.signal });
    if (response.status === 404) throw new NotFoundError(path);
    const isJson = response.headers.get("content-type")?.includes("application/json");
    if (!response.ok || !isJson) throw new Error(`API respondeu ${response.status}`);
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

function fromLocal(path) {
  const data = localGet(path);
  if (data === NOT_FOUND) throw new NotFoundError(path);
  return data;
}

/** Busca na API; se ela estiver indisponível, responde com os dados locais. */
export async function apiGet(path) {
  if (cache.has(path)) return cache.get(path);

  let data;
  if (apiAvailable) {
    try {
      data = await fetchFromApi(path);
    } catch (error) {
      if (error instanceof NotFoundError) throw error;
      console.warn("API indisponível, usando dados locais.", error.message);
      apiAvailable = false;
      data = fromLocal(path);
    }
  } else {
    data = fromLocal(path);
  }

  cache.set(path, data);
  return data;
}

export const api = {
  artists: () => apiGet("/artists"),
  artist: (id) => apiGet(`/artists/${encodeURIComponent(id)}`),
  songs: () => apiGet("/songs"),
  song: (id) => apiGet(`/songs/${encodeURIComponent(id)}`),
  search: (query) => apiGet(`/search?q=${encodeURIComponent(query)}`),
};
