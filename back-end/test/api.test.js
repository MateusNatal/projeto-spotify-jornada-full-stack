import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/app.js";
import { createMemoryRepository, loadSeedData } from "../src/repository.js";

let server;
let baseUrl;

before(async () => {
  const repository = createMemoryRepository(await loadSeedData());
  server = createApp({ repository }).listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}/api`;
});

after(() => server.close());

const get = async (path) => {
  const response = await fetch(baseUrl + path);
  return { status: response.status, body: await response.json() };
};

test("GET /health informa a fonte dos dados", async () => {
  const { status, body } = await get("/health");
  assert.equal(status, 200);
  assert.deepEqual(body, { status: "ok", source: "memory" });
});

test("GET /artists lista os 20 artistas", async () => {
  const { status, body } = await get("/artists");
  assert.equal(status, 200);
  assert.equal(body.length, 20);
  assert.ok(body.every((artist) => artist.id && artist.name && artist.image));
});

test("GET /artists/:id traz o artista com as músicas dele", async () => {
  const { status, body } = await get("/artists/henrique-e-juliano");
  assert.equal(status, 200);
  assert.equal(body.name, "Henrique & Juliano");
  assert.equal(body.songs.length, 10);
  assert.ok(body.songs.every((song) => song.artistId === "henrique-e-juliano"));
});

test("GET /artists/:id inexistente responde 404", async () => {
  const { status, body } = await get("/artists/nao-existe");
  assert.equal(status, 404);
  assert.match(body.error, /não encontrado/);
});

test("GET /songs filtra por artistId", async () => {
  const all = await get("/songs");
  assert.equal(all.body.length, 200);
  const filtered = await get("/songs?artistId=nattan");
  assert.equal(filtered.body.length, 10);
});

test("GET /songs/:id responde a música ou 404", async () => {
  const ok = await get("/songs/xonei-henrique-e-juliano");
  assert.equal(ok.status, 200);
  assert.equal(ok.body.name, "Xonei");
  const missing = await get("/songs/nao-existe");
  assert.equal(missing.status, 404);
});

test("GET /search ignora acentos e maiúsculas", async () => {
  const { body } = await get("/search?q=MARILIA");
  assert.equal(body.artists[0].name, "Marília Mendonça");
  assert.ok(body.songs.length > 0);
});

test("GET /search sem termo devolve listas vazias", async () => {
  const { body } = await get("/search?q=");
  assert.deepEqual(body, { artists: [], songs: [] });
});

test("rota de API desconhecida responde 404 em JSON", async () => {
  const { status } = await get("/qualquer-coisa");
  assert.equal(status, 404);
});
