import { Pause, Play } from "lucide-react";
import { usePlayer } from "../player/contexts.js";
import { isSameList } from "../player/playerReducer.js";

/** Botão grande de tocar/pausar uma lista inteira (artista, curtidas...). */
export function PlayListButton({ songs, label }) {
  const { queue, isPlaying, playQueue, togglePlay } = usePlayer();
  const active = isSameList(queue, songs);
  const playing = active && isPlaying;

  return (
    <button
      type="button"
      className="play-button"
      disabled={!songs.length}
      onClick={() => (active ? togglePlay() : playQueue(songs))}
      aria-label={playing ? `Pausar ${label}` : `Tocar ${label}`}
    >
      {playing ? <Pause size={26} fill="currentColor" /> : <Play size={26} fill="currentColor" />}
    </button>
  );
}
