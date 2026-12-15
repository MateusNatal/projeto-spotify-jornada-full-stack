import { Link } from "react-router-dom";
import { Clock3, Pause, Play } from "lucide-react";
import { usePlayer } from "../player/contexts.js";
import { LikeButton } from "./LikeButton.jsx";
import { Equalizer } from "./Equalizer.jsx";

export function TrackList({ songs, showArtist = true, label = "Músicas" }) {
  const { song: current, isPlaying, playQueue, togglePlay } = usePlayer();

  return (
    <div className="tracklist" role="table" aria-label={label}>
      <div className="tracklist__head" role="row">
        <span role="columnheader">#</span>
        <span role="columnheader">Título</span>
        <span role="columnheader" className="tracklist__like-col">
          <span className="visually-hidden">Curtir</span>
        </span>
        <span role="columnheader" className="tracklist__duration">
          <Clock3 size={16} aria-label="Duração" />
        </span>
      </div>

      {songs.map((song, index) => {
        const isCurrent = current?.id === song.id;
        const playingThis = isCurrent && isPlaying;
        return (
          <div
            key={song.id}
            role="row"
            className={`track ${isCurrent ? "is-current" : ""}`}
            onDoubleClick={() => (isCurrent ? togglePlay() : playQueue(songs, index))}
          >
            <span role="cell" className="track__index">
              <span className="track__number">
                {playingThis ? <Equalizer /> : index + 1}
              </span>
              <button
                type="button"
                className="track__play"
                onClick={() => (isCurrent ? togglePlay() : playQueue(songs, index))}
                aria-label={playingThis ? `Pausar ${song.name}` : `Tocar ${song.name}`}
              >
                {playingThis ? (
                  <Pause size={16} fill="currentColor" />
                ) : (
                  <Play size={16} fill="currentColor" />
                )}
              </button>
            </span>

            <span role="cell" className="track__main">
              <img src={song.image} alt="" width={40} height={40} loading="lazy" />
              <span className="track__text">
                <Link to={`/song/${song.id}`} className="track__name">
                  {song.name}
                </Link>
                {showArtist && (
                  <Link to={`/artist/${song.artistId}`} className="track__artist">
                    {song.artist}
                  </Link>
                )}
              </span>
            </span>

            <span role="cell" className="track__like">
              <LikeButton song={song} size={16} />
            </span>

            <span role="cell" className="track__duration">
              {song.duration}
            </span>
          </div>
        );
      })}
    </div>
  );
}
