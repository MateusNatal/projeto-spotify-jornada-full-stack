import { Link } from "react-router-dom";
import {
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume1,
  Volume2,
  VolumeX,
  AudioLines,
} from "lucide-react";
import { usePlayer, useProgress } from "../player/contexts.js";
import { formatTime } from "../utils/time.js";
import { Slider } from "./Slider.jsx";
import { LikeButton } from "./LikeButton.jsx";

const REPEAT_LABEL = {
  off: "Repetir: desligado",
  all: "Repetir: toda a lista",
  one: "Repetir: só esta música",
};

function Progress() {
  const { seek } = usePlayer();
  const { currentTime, duration } = useProgress();
  return (
    <div className="player__progress">
      <span className="player__time">{formatTime(currentTime)}</span>
      <Slider
        value={currentTime}
        max={duration}
        step={0.1}
        onChange={seek}
        label="Posição da música"
        valueText={`${formatTime(currentTime)} de ${formatTime(duration)}`}
        className="player__seek"
      />
      <span className="player__time">{formatTime(duration)}</span>
    </div>
  );
}

export function PlayerBar() {
  const player = usePlayer();
  const { song, isPlaying, shuffle, repeat, volume, muted } = player;

  if (!song) {
    return (
      <footer className="player player--empty">
        <AudioLines size={20} aria-hidden="true" />
        <p>Escolha uma música para começar a ouvir.</p>
      </footer>
    );
  }

  const VolumeIcon = muted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;
  const RepeatIcon = repeat === "one" ? Repeat1 : Repeat;

  return (
    <footer className="player" aria-label="Player">
      <div className="player__track">
        <img className="player__cover" src={song.image} alt="" width={56} height={56} />
        <div className="player__info">
          <Link to={`/song/${song.id}`} className="player__name">
            {song.name}
          </Link>
          <Link to={`/artist/${song.artistId}`} className="player__artist">
            {song.artist}
          </Link>
        </div>
        <LikeButton song={song} />
      </div>

      <div className="player__center">
        <div className="player__controls">
          <button
            type="button"
            className={`icon-button player__toggle ${shuffle ? "is-active" : ""}`}
            onClick={player.toggleShuffle}
            aria-pressed={shuffle}
            aria-label="Modo aleatório"
            title="Modo aleatório"
          >
            <Shuffle size={18} />
          </button>
          <button
            type="button"
            className="icon-button"
            onClick={player.previous}
            aria-label="Música anterior"
            title="Anterior"
          >
            <SkipBack size={22} fill="currentColor" />
          </button>
          <button
            type="button"
            className="play-button play-button--small"
            onClick={player.togglePlay}
            aria-label={isPlaying ? "Pausar" : "Tocar"}
          >
            {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" />}
          </button>
          <button
            type="button"
            className="icon-button"
            onClick={player.next}
            aria-label="Próxima música"
            title="Próxima"
          >
            <SkipForward size={22} fill="currentColor" />
          </button>
          <button
            type="button"
            className={`icon-button player__toggle ${repeat !== "off" ? "is-active" : ""}`}
            onClick={player.cycleRepeat}
            aria-label={REPEAT_LABEL[repeat]}
            title={REPEAT_LABEL[repeat]}
          >
            <RepeatIcon size={18} />
          </button>
        </div>
        <Progress />
      </div>

      <div className="player__volume">
        <button
          type="button"
          className="icon-button"
          onClick={player.toggleMute}
          aria-label={muted ? "Ativar som" : "Silenciar"}
          title={muted ? "Ativar som" : "Silenciar"}
        >
          <VolumeIcon size={20} />
        </button>
        <Slider
          value={muted ? 0 : volume}
          max={1}
          step={0.01}
          onChange={player.setVolume}
          label="Volume"
          valueText={`${Math.round((muted ? 0 : volume) * 100)}%`}
          className="player__volume-slider"
        />
      </div>
    </footer>
  );
}
