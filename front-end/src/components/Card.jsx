import { Link } from "react-router-dom";
import { Play, Pause } from "lucide-react";

/**
 * Card de artista ou música. O link cobre o card inteiro e o botão de play
 * fica por cima dele, sem aninhar um botão dentro de um link.
 */
export function Card({ to, image, title, subtitle, round = false, onPlay, playing = false }) {
  return (
    <article className={`card ${round ? "card--round" : ""}`}>
      <div className="card__media">
        <img src={image} alt="" loading="lazy" width={300} height={300} />
        {onPlay && (
          <button
            type="button"
            className={`play-button card__play ${playing ? "is-visible" : ""}`}
            onClick={onPlay}
            aria-label={playing ? `Pausar ${title}` : `Tocar ${title}`}
          >
            {playing ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" />}
          </button>
        )}
      </div>
      <Link to={to} className="card__link">
        <h3 className="card__title">{title}</h3>
      </Link>
      <p className="card__subtitle">{subtitle}</p>
    </article>
  );
}
