import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { PlayerContext, ProgressContext } from "./contexts.js";
import { currentSong, initialPlayerState, playerReducer } from "./playerReducer.js";
import { parseDuration } from "../utils/time.js";
import { useLocalStorage } from "../hooks/useLocalStorage.js";

const RESTART_THRESHOLD = 3; // segundos: "anterior" depois disso reinicia a música

export function PlayerProvider({ children }) {
  const audioRef = useRef(null);
  const [state, dispatch] = useReducer(playerReducer, initialPlayerState);
  const [progress, setProgress] = useState({ currentTime: 0, duration: 0 });
  const [volume, setVolume] = useLocalStorage("sintonia:volume", 0.8);
  const [muted, setMuted] = useState(false);

  const song = currentSong(state);
  const songKey = song ? `${song.id}:${state.restartToken}` : null;

  // Troca de faixa (ou recomeço da mesma).
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !song) return;
    if (audio.dataset.src !== song.audio) {
      audio.src = song.audio;
      audio.dataset.src = song.audio;
    }
    audio.currentTime = 0;
    setProgress({ currentTime: 0, duration: parseDuration(song.duration) });
    // songKey já inclui song.id e restartToken.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [songKey]);

  // Play/pause acompanha o estado.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !song) return;
    if (state.isPlaying) {
      audio.play()?.catch(() => dispatch({ type: "setPlaying", value: false }));
    } else {
      audio.pause();
    }
  }, [state.isPlaying, songKey, song]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
    audio.muted = muted;
  }, [volume, muted]);

  const seek = useCallback((seconds) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = seconds;
    setProgress((current) => ({ ...current, currentTime: seconds }));
  }, []);

  const previous = useCallback(() => {
    if ((audioRef.current?.currentTime ?? 0) > RESTART_THRESHOLD) seek(0);
    else dispatch({ type: "previous" });
  }, [seek]);

  const controls = useMemo(
    () => ({
      playQueue: (songs, startIndex = 0) => dispatch({ type: "playQueue", songs, startIndex }),
      togglePlay: () => dispatch({ type: "togglePlay" }),
      next: () => dispatch({ type: "next" }),
      previous,
      seek,
      toggleShuffle: () => dispatch({ type: "toggleShuffle" }),
      cycleRepeat: () => dispatch({ type: "cycleRepeat" }),
      setVolume: (value) => {
        setVolume(value);
        setMuted(false);
      },
      toggleMute: () => setMuted((value) => !value),
    }),
    [previous, seek, setVolume],
  );

  // Controles do sistema: teclas de mídia, tela de bloqueio do celular.
  useEffect(() => {
    if (!("mediaSession" in navigator) || !song) return;
    navigator.mediaSession.metadata = new window.MediaMetadata({
      title: song.name,
      artist: song.artist,
      album: "Sintonia",
      artwork: [{ src: song.image, sizes: "300x300", type: "image/jpeg" }],
    });
    const handlers = {
      play: () => dispatch({ type: "setPlaying", value: true }),
      pause: () => dispatch({ type: "setPlaying", value: false }),
      nexttrack: controls.next,
      previoustrack: controls.previous,
    };
    Object.entries(handlers).forEach(([action, handler]) => {
      try {
        navigator.mediaSession.setActionHandler(action, handler);
      } catch {
        // ação não suportada neste navegador
      }
    });
  }, [song, controls]);

  // Barra de espaço toca/pausa, exceto quando o foco está num campo ou botão.
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.code !== "Space" || event.repeat) return;
      const tag = event.target.tagName;
      if (["INPUT", "TEXTAREA", "SELECT", "BUTTON", "A"].includes(tag)) return;
      if (event.target.isContentEditable) return;
      event.preventDefault();
      dispatch({ type: "togglePlay" });
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const value = useMemo(
    () => ({
      song,
      queue: state.queue,
      isPlaying: state.isPlaying,
      shuffle: state.shuffle,
      repeat: state.repeat,
      volume,
      muted,
      ...controls,
    }),
    [song, state.queue, state.isPlaying, state.shuffle, state.repeat, volume, muted, controls],
  );

  return (
    <PlayerContext.Provider value={value}>
      <ProgressContext.Provider value={progress}>
        {children}
        <audio
          ref={audioRef}
          preload="metadata"
          onTimeUpdate={(event) => {
            const { currentTime } = event.currentTarget;
            setProgress((current) => ({ ...current, currentTime }));
          }}
          onLoadedMetadata={(event) => {
            const { duration } = event.currentTarget;
            if (Number.isFinite(duration)) setProgress((current) => ({ ...current, duration }));
          }}
          onPlay={() => dispatch({ type: "setPlaying", value: true })}
          onPause={(event) => {
            // "pause" também dispara no fim da faixa; aí quem decide é o onEnded.
            if (!event.currentTarget.ended) dispatch({ type: "setPlaying", value: false });
          }}
          onEnded={() => dispatch({ type: "ended" })}
        />
      </ProgressContext.Provider>
    </PlayerContext.Provider>
  );
}
