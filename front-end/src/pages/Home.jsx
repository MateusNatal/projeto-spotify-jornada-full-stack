import { useMemo } from "react";
import { api } from "../api/client.js";
import { useApi } from "../hooks/useApi.js";
import { useDocumentTitle } from "../hooks/useDocumentTitle.js";
import { useLibrary } from "../library/context.js";
import { Section, CardGrid } from "../components/Section.jsx";
import { ArtistCard, SongCard } from "../components/cards.jsx";
import { CardGridSkeleton, ErrorState } from "../components/states.jsx";

function greeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 5) return "Boa noite";
  if (hour < 12) return "Bom dia";
  if (hour < 18) return "Boa tarde";
  return "Boa noite";
}

const HOME_ARTISTS = 6;
const HOME_SONGS = 12;

export function Home() {
  useDocumentTitle("Início");
  const artists = useApi(api.artists, "artists");
  const songs = useApi(api.songs, "songs");
  const { liked } = useLibrary();

  // A faixa mais popular de cada artista, para a home não repetir o mesmo nome.
  const songList = useMemo(() => {
    const seen = new Set();
    return (songs.data ?? [])
      .filter((song) => !seen.has(song.artistId) && seen.add(song.artistId))
      .slice(0, HOME_SONGS);
  }, [songs.data]);

  return (
    <div className="page">
      <h1 className="page__greeting">{greeting()}</h1>

      {liked.length > 0 && (
        <Section title="Suas curtidas" moreTo="/library">
          <CardGrid single>
            {liked.slice(0, HOME_ARTISTS).map((song, index) => (
              <SongCard key={song.id} song={song} list={liked} index={index} />
            ))}
          </CardGrid>
        </Section>
      )}

      <Section title="Artistas em alta" moreTo="/artists">
        {artists.error ? (
          <ErrorState error={artists.error} onRetry={artists.retry} />
        ) : artists.loading ? (
          <CardGridSkeleton round count={HOME_ARTISTS} />
        ) : (
          <CardGrid single>
            {artists.data.slice(0, HOME_ARTISTS).map((artist) => (
              <ArtistCard key={artist.id} artist={artist} />
            ))}
          </CardGrid>
        )}
      </Section>

      <Section title="Músicas populares" moreTo="/songs">
        {songs.error ? (
          <ErrorState error={songs.error} onRetry={songs.retry} />
        ) : songs.loading ? (
          <CardGridSkeleton count={HOME_SONGS} />
        ) : (
          <CardGrid>
            {songList.map((song, index) => (
              <SongCard key={song.id} song={song} list={songList} index={index} />
            ))}
          </CardGrid>
        )}
      </Section>
    </div>
  );
}
