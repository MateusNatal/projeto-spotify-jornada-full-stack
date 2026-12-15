import { createContext, useContext } from "react";

export const PlayerContext = createContext(null);
// O progresso muda várias vezes por segundo; separado, só a barra do player re-renderiza.
export const ProgressContext = createContext({ currentTime: 0, duration: 0 });

export function usePlayer() {
  const context = useContext(PlayerContext);
  if (!context) throw new Error("usePlayer precisa estar dentro de <PlayerProvider>");
  return context;
}

export const useProgress = () => useContext(ProgressContext);
