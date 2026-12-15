import { Link, useParams } from "react-router-dom";
import { Pause, Play } from "lucide-react";
import { api } from "../api/client.js";
import { useApi } from "../hooks/useApi.js";
import { useDocumentTitle } from "../hooks/useDocumentTitle.js";
import { usePlayer } from "../player/contexts.js";
import { TrackList } from "../components/TrackList.jsx";
import { LikeButton } from "../components/LikeButton.jsx";
import { ErrorState, PageSkeleton } from "../components/states.jsx";

export function Song() {
  const { id } = useParams();
  const { data: song, error, loading, retry } = useApi(() => api.song(id), `song:${id}`);
  const artistId = song?.artistId;
  const artist = useApi(() => (artistId ? api.artist(artistId) : Promise.resolve(null)), `artist:${artistId}`);
  const { song: current, isPlaying, playQueue, togglePlay } = usePlayer();
  useDocumentTitle(song ? `${song.name} – ${song.artist}` : null);

  if (error) return <ErrorState error={error} onRetry={retry} />;
  if (loading) return <PageSkeleton />;

  const isCurrent = current?.id === song.id;
  const artistSongs = artist.data?.songs ?? [song];

  const play = () => {
    if (isCurrent) return togglePlay();
    const index = artistSongs.findIndex((item) => item.id === song.id);
    // Toca a música e segue com as outras do mesmo artista.
    playQueue(artistSongs, Math.max(index, 0));
  };

  return (
    <div className="page">
      <section className="song-hero">
        <img className="song-hero__cover" src={song.image} alt={`Capa de ${song.name}`} />
        <div className="song-hero__info">
          <p className="hero__eyebrow">Música</p>
          <h1 className="song-hero__title">{song.name}</h1>
          <p className="hero__meta">
            {artist.data && (
              <img className="song-hero__avatar" src={artist.data.image} alt="" width={28} height={28} />
            )}
            <Link to={`/artist/${song.artistId}`} className="song-hero__artist">
              {song.artist}
            </Link>
            <span>· {song.duration}</span>
          </p>
          <div className="actions">
            <button
              type="button"
              className="play-button"
              onClick={play}
              aria-label={isCurrent && isPlaying ? `Pausar ${song.name}` : `Tocar ${song.name}`}
            >
              {isCurrent && isPlaying ? (
                <Pause size={26} fill="currentColor" />
              ) : (
                <Play size={26} fill="currentColor" />
              )}
            </button>
            <LikeButton song={song} size={28} />
          </div>
        </div>
      </section>

      {artist.data && (
        <section className="section">
          <h2 className="section__title">Mais de {song.artist}</h2>
          <TrackList songs={artist.data.songs} showArtist={false} label={`Músicas de ${song.artist}`} />
        </section>
      )}
    </div>
  );
}
