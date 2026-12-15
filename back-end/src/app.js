import express from "express";
import cors from "cors";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const notFound = (response, what) =>
  response.status(404).json({ error: `${what} não encontrado` });

// Repassa erros de handlers assíncronos para o middleware de erro (Express 4).
const handle = (fn) => (request, response, next) =>
  Promise.resolve(fn(request, response, next)).catch(next);

export function createApp({ repository, staticDir } = {}) {
  const app = express();
  app.disable("x-powered-by");
  app.use(cors());

  const api = express.Router();

  api.get("/health", (request, response) => {
    response.json({ status: "ok", source: repository.source });
  });

  api.get(
    "/artists",
    handle(async (request, response) => {
      response.json(await repository.listArtists());
    }),
  );

  api.get(
    "/artists/:id",
    handle(async (request, response) => {
      const artist = await repository.getArtist(request.params.id);
      if (!artist) return notFound(response, "Artista");
      const songs = await repository.listSongs({ artistId: artist.id });
      response.json({ ...artist, songs });
    }),
  );

  api.get(
    "/songs",
    handle(async (request, response) => {
      const { artistId } = request.query;
      response.json(
        await repository.listSongs({ artistId: artistId ? String(artistId) : undefined }),
      );
    }),
  );

  api.get(
    "/songs/:id",
    handle(async (request, response) => {
      const song = await repository.getSong(request.params.id);
      if (!song) return notFound(response, "Música");
      response.json(song);
    }),
  );

  api.get(
    "/search",
    handle(async (request, response) => {
      const query = String(request.query.q ?? "").slice(0, 100);
      response.json(await repository.search(query));
    }),
  );

  api.use((request, response) => notFound(response, "Endpoint"));

  app.use("/api", api);

  // Em produção o mesmo servidor entrega o front-end compilado (SPA).
  if (staticDir && existsSync(staticDir)) {
    app.use(express.static(staticDir));
    app.get("*", (request, response) => {
      response.sendFile(path.join(staticDir, "index.html"));
    });
  }

  // eslint-disable-next-line no-unused-vars
  app.use((error, request, response, next) => {
    console.error(error);
    response.status(500).json({ error: "Erro interno do servidor" });
  });

  return app;
}

export const defaultStaticDir = fileURLToPath(
  new URL("../../front-end/dist", import.meta.url),
);
