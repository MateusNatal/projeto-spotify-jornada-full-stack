// Estado da fila de reprodução. Funções puras: nada de <audio> aqui,
// o que permite testar todas as regras de próxima/anterior/aleatório/repetir.

export const REPEAT_MODES = ["off", "all", "one"];

export const initialPlayerState = {
  queue: [], // músicas na ordem original da lista
  order: [], // índices de `queue` na ordem em que vão tocar
  position: -1, // posição atual dentro de `order`
  isPlaying: false,
  shuffle: false,
  repeat: "off",
  restartToken: 0, // muda quando a mesma música precisa recomeçar
};

const identity = (length) => Array.from({ length }, (_, index) => index);

/** Ordem embaralhada que começa por `first` (a música atual continua tocando). */
export function shuffledOrder(length, first, random = Math.random) {
  const rest = identity(length).filter((index) => index !== first);
  for (let i = rest.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  return first >= 0 ? [first, ...rest] : rest;
}

export const currentSong = (state) =>
  state.position >= 0 ? state.queue[state.order[state.position]] ?? null : null;

/** true quando a fila tocando é exatamente esta lista. */
export function isSameList(queue, songs) {
  return (
    queue.length === songs.length &&
    queue.length > 0 &&
    queue.every((song, index) => song.id === songs[index].id)
  );
}

const moveTo = (state, position) => ({ ...state, position, isPlaying: true });

export function playerReducer(state, action) {
  switch (action.type) {
    case "playQueue": {
      const { songs, startIndex = 0, order } = action;
      if (!songs.length) return state;
      if (state.shuffle) {
        return {
          ...state,
          queue: songs,
          order: order ?? shuffledOrder(songs.length, startIndex),
          position: 0,
          isPlaying: true,
          restartToken: state.restartToken + 1,
        };
      }
      return {
        ...state,
        queue: songs,
        order: identity(songs.length),
        position: startIndex,
        isPlaying: true,
        restartToken: state.restartToken + 1,
      };
    }

    case "togglePlay":
      return currentSong(state) ? { ...state, isPlaying: !state.isPlaying } : state;

    case "setPlaying":
      return currentSong(state) ? { ...state, isPlaying: action.value } : state;

    case "next": {
      if (!currentSong(state)) return state;
      const last = state.order.length - 1;
      if (state.position < last) return moveTo(state, state.position + 1);
      if (state.repeat === "all") return moveTo(state, 0);
      return { ...state, isPlaying: false };
    }

    case "previous": {
      if (!currentSong(state)) return state;
      if (state.position > 0) return moveTo(state, state.position - 1);
      if (state.repeat === "all") return moveTo(state, state.order.length - 1);
      return { ...state, isPlaying: true, restartToken: state.restartToken + 1 };
    }

    case "ended": {
      if (state.repeat === "one") {
        return { ...state, isPlaying: true, restartToken: state.restartToken + 1 };
      }
      return playerReducer(state, { type: "next" });
    }

    case "toggleShuffle": {
      const currentIndex = state.position >= 0 ? state.order[state.position] : -1;
      if (state.shuffle) {
        return {
          ...state,
          shuffle: false,
          order: identity(state.queue.length),
          position: currentIndex,
        };
      }
      return {
        ...state,
        shuffle: true,
        order: action.order ?? shuffledOrder(state.queue.length, currentIndex),
        position: currentIndex >= 0 ? 0 : -1,
      };
    }

    case "cycleRepeat": {
      const next = (REPEAT_MODES.indexOf(state.repeat) + 1) % REPEAT_MODES.length;
      return { ...state, repeat: REPEAT_MODES[next] };
    }

    default:
      throw new Error(`Ação desconhecida: ${action.type}`);
  }
}
