import { Card } from "./Card.jsx";
import { isSameList } from "../player/playerReducer.js";
import { usePlayer } from "../player/contexts.js";
import { api } from "../api/client.js";

export function ArtistCard({ artist }) {
  const { queue, isPlaying, playQueue, togglePlay } = usePlayer();
  const active = queue.length > 0 && queue.every((song) => song.artistId === artist.id);

  const play = async () => {
    if (active) return togglePlay();
    const { songs } = await api.artist(artist.id);
    playQueue(songs);
  };

  return (
    <Card
      to={`/artist/${artist.id}`}
      image={artist.image}
      title={artist.name}
      subtitle="Artista"
      round
      onPlay={play}
      playing={active && isPlaying}
    />
  );
}

/** `list` é a lista onde o card aparece: vira a fila ao tocar. */
export function SongCard({ song, list, index }) {
  const { song: current, queue, isPlaying, playQueue, togglePlay } = usePlayer();
  const active = current?.id === song.id && isSameList(queue, list);

  return (
    <Card
      to={`/song/${song.id}`}
      image={song.image}
      title={song.name}
      subtitle={song.artist}
      onPlay={() => (active ? togglePlay() : playQueue(list, index))}
      playing={active && isPlaying}
    />
  );
}
