import { readFile } from "node:fs/promises";

const DATA_DIR = new URL("../../data/", import.meta.url);

export async function loadSeedData() {
  const [artists, songs] = await Promise.all([
    readFile(new URL("artists.json", DATA_DIR), "utf8").then(JSON.parse),
    readFile(new URL("songs.json", DATA_DIR), "utf8").then(JSON.parse),
  ]);
  return { artists, songs };
}

export const normalize = (text) =>
  String(text)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();

/**
 * Repositório em memória: usa os JSON de /data.
 * É o padrão quando MONGODB_URI não está definida, então o projeto roda sem banco.
 */
export function createMemoryRepository({ artists, songs }) {
  return {
    source: "memory",
    async listArtists() {
      return artists;
    },
    async getArtist(id) {
      return artists.find((artist) => artist.id === id) ?? null;
    },
    async listSongs({ artistId } = {}) {
      return artistId ? songs.filter((song) => song.artistId === artistId) : songs;
    },
    async getSong(id) {
      return songs.find((song) => song.id === id) ?? null;
    },
    async search(query, limit = 20) {
      const q = normalize(query);
      if (!q) return { artists: [], songs: [] };
      const match = (value) => normalize(value).includes(q);
      return {
        artists: artists.filter((artist) => match(artist.name)).slice(0, limit),
        songs: songs
          .filter((song) => match(song.name) || match(song.artist))
          .slice(0, limit),
      };
    },
  };
}

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const withoutMongoId = { projection: { _id: 0 } };

/** Repositório MongoDB, usado quando MONGODB_URI está definida. */
export async function createMongoRepository(uri, dbName = "sintonia") {
  const { MongoClient } = await import("mongodb");
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 8000 });
  await client.connect();
  const db = client.db(dbName);
  const artists = db.collection("artists");
  const songs = db.collection("songs");

  return {
    source: "mongodb",
    client,
    listArtists: () => artists.find({}, withoutMongoId).toArray(),
    getArtist: (id) => artists.findOne({ id }, withoutMongoId),
    listSongs: ({ artistId } = {}) =>
      songs.find(artistId ? { artistId } : {}, withoutMongoId).toArray(),
    getSong: (id) => songs.findOne({ id }, withoutMongoId),
    async search(query, limit = 20) {
      const q = String(query).trim();
      if (!q) return { artists: [], songs: [] };
      const regex = new RegExp(escapeRegex(q), "i");
      const [foundArtists, foundSongs] = await Promise.all([
        artists.find({ name: regex }, withoutMongoId).limit(limit).toArray(),
        songs
          .find({ $or: [{ name: regex }, { artist: regex }] }, withoutMongoId)
          .limit(limit)
          .toArray(),
      ]);
      return { artists: foundArtists, songs: foundSongs };
    },
  };
}

export async function createRepository(env = process.env) {
  if (env.MONGODB_URI) {
    return createMongoRepository(env.MONGODB_URI, env.MONGODB_DB);
  }
  return createMemoryRepository(await loadSeedData());
}
