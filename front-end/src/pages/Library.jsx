import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { useLibrary } from "../library/context.js";
import { useDocumentTitle } from "../hooks/useDocumentTitle.js";
import { TrackList } from "../components/TrackList.jsx";
import { PlayListButton } from "../components/PlayListButton.jsx";
import { EmptyState } from "../components/states.jsx";
import { totalDuration } from "../utils/time.js";

export function Library() {
  useDocumentTitle("Músicas curtidas");
  const { liked } = useLibrary();

  return (
    <div className="page page--flush">
      <header className="hero hero--liked">
        <div className="hero__content">
          <p className="hero__eyebrow">Playlist</p>
          <h1 className="hero__title">Músicas curtidas</h1>
          <p className="hero__meta">
            {liked.length} {liked.length === 1 ? "música" : "músicas"}
            {liked.length > 0 && ` · ${totalDuration(liked)}`}
          </p>
        </div>
      </header>

      <div className="page__body">
        {liked.length === 0 ? (
          <EmptyState icon={Heart} title="Você ainda não curtiu nenhuma música">
            <p>Toque no coração ao lado de uma música para guardá-la aqui.</p>
            <Link to="/search" className="button">
              Buscar músicas
            </Link>
          </EmptyState>
        ) : (
          <>
            <div className="actions">
              <PlayListButton songs={liked} label="músicas curtidas" />
            </div>
            <TrackList songs={liked} label="Músicas curtidas" />
          </>
        )}
      </div>
    </div>
  );
}
