// Mesma interface da API, respondida com os dados de seed empacotados no build.
// É o plano B quando a API está fora do ar, então o site nunca fica em branco.
import artists from "../../../data/artists.json";
import songs from "../../../data/songs.json";
import { normalize } from "../utils/text.js";

const NOT_FOUND = Symbol("not-found");

export function localGet(path) {
  const url = new URL(path, "http://local");
  const parts = url.pathname.split("/").filter(Boolean);

  if (parts[0] === "artists") {
    if (parts.length === 1) return artists;
    const artist = artists.find((item) => item.id === parts[1]);
    if (!artist) return NOT_FOUND;
    return { ...artist, songs: songs.filter((song) => song.artistId === artist.id) };
  }

  if (parts[0] === "songs") {
    if (parts.length === 1) {
      const artistId = url.searchParams.get("artistId");
      return artistId ? songs.filter((song) => song.artistId === artistId) : songs;
    }
    return songs.find((song) => song.id === parts[1]) ?? NOT_FOUND;
  }

  if (parts[0] === "search") {
    const q = normalize(url.searchParams.get("q") ?? "");
    if (!q) return { artists: [], songs: [] };
    const match = (value) => normalize(value).includes(q);
    return {
      artists: artists.filter((artist) => match(artist.name)).slice(0, 20),
      songs: songs.filter((song) => match(song.name) || match(song.artist)).slice(0, 20),
    };
  }

  return NOT_FOUND;
}

export { NOT_FOUND };
