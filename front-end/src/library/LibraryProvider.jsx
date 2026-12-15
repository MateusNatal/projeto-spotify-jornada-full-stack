import { useMemo } from "react";
import { LibraryContext } from "./context.js";
import { useLocalStorage } from "../hooks/useLocalStorage.js";

/** Músicas curtidas, salvas no navegador (mais recente primeiro). */
export function LibraryProvider({ children }) {
  const [liked, setLiked] = useLocalStorage("sintonia:liked", []);

  const value = useMemo(() => {
    const likedIds = new Set(liked.map((song) => song.id));
    return {
      liked,
      isLiked: (id) => likedIds.has(id),
      toggleLike: (song) =>
        setLiked((current) =>
          current.some((item) => item.id === song.id)
            ? current.filter((item) => item.id !== song.id)
            : [song, ...current],
        ),
    };
  }, [liked, setLiked]);

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}
