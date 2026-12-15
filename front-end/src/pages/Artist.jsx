import { useParams } from "react-router-dom";
import { Shuffle } from "lucide-react";
import { api } from "../api/client.js";
import { useApi } from "../hooks/useApi.js";
import { useDocumentTitle } from "../hooks/useDocumentTitle.js";
import { usePlayer } from "../player/contexts.js";
import { TrackList } from "../components/TrackList.jsx";
import { PlayListButton } from "../components/PlayListButton.jsx";
import { isSameList } from "../player/playerReducer.js";
import { ErrorState, PageSkeleton } from "../components/states.jsx";
import { totalDuration } from "../utils/time.js";

export function Artist() {
  const { id } = useParams();
  const { data: artist, error, loading, retry } = useApi(() => api.artist(id), `artist:${id}`);
  const { queue, shuffle, toggleShuffle, playQueue } = usePlayer();
  useDocumentTitle(artist?.name);

  if (error) return <ErrorState error={error} onRetry={retry} />;
  if (loading) return <PageSkeleton />;

  const { name, banner, image, songs } = artist;

  const shufflePlay = () => {
    if (!shuffle) toggleShuffle();
    if (!isSameList(queue, songs)) {
      playQueue(songs, Math.floor(Math.random() * songs.length));
    }
  };

  return (
    <div className="page page--flush">
      <header className="hero" style={{ "--hero-image": `url(${banner || image})` }}>
        <div className="hero__content">
          <p className="hero__eyebrow">Artista</p>
          <h1 className="hero__title">{name}</h1>
          <p className="hero__meta">
            {songs.length} músicas · {totalDuration(songs)}
          </p>
        </div>
      </header>

      <div className="page__body">
        <div className="actions">
          <PlayListButton songs={songs} label={`músicas de ${name}`} />
          <button
            type="button"
            className={`icon-button icon-button--large ${shuffle ? "is-active" : ""}`}
            onClick={shufflePlay}
            aria-label={`Tocar ${name} no modo aleatório`}
            title="Aleatório"
          >
            <Shuffle size={26} />
          </button>
        </div>

        <h2 className="section__title">Populares</h2>
        <TrackList songs={songs} showArtist={false} label={`Músicas de ${name}`} />
      </div>
    </div>
  );
}
