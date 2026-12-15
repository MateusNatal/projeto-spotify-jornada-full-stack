import { Heart } from "lucide-react";
import { useLibrary } from "../library/context.js";

export function LikeButton({ song, size = 18 }) {
  const { isLiked, toggleLike } = useLibrary();
  const liked = isLiked(song.id);
  const label = liked
    ? `Remover ${song.name} das músicas curtidas`
    : `Curtir ${song.name}`;

  return (
    <button
      type="button"
      className={`icon-button like-button ${liked ? "is-active" : ""}`}
      onClick={() => toggleLike(song)}
      aria-pressed={liked}
      aria-label={label}
      title={liked ? "Remover das curtidas" : "Curtir"}
    >
      <Heart size={size} fill={liked ? "currentColor" : "none"} />
    </button>
  );
}
