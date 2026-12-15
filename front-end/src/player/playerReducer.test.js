import { describe, expect, it } from "vitest";
import {
  currentSong,
  initialPlayerState,
  isSameList,
  playerReducer,
  shuffledOrder,
} from "./playerReducer.js";

const songs = ["a", "b", "c", "d"].map((id) => ({ id, name: id.toUpperCase() }));

const reduce = (...actions) => actions.reduce(playerReducer, initialPlayerState);
const play = (startIndex = 0) => ({ type: "playQueue", songs, startIndex });

describe("playerReducer", () => {
  it("começa sem música", () => {
    expect(currentSong(initialPlayerState)).toBeNull();
    expect(reduce({ type: "next" })).toEqual(initialPlayerState);
    expect(reduce({ type: "togglePlay" }).isPlaying).toBe(false);
  });

  it("toca uma lista a partir da faixa escolhida", () => {
    const state = reduce(play(2));
    expect(currentSong(state).id).toBe("c");
    expect(state.isPlaying).toBe(true);
  });

  it("avança e volta na ordem da lista", () => {
    expect(currentSong(reduce(play(0), { type: "next" })).id).toBe("b");
    expect(currentSong(reduce(play(2), { type: "previous" })).id).toBe("b");
  });

  it("para no fim da lista quando repetir está desligado", () => {
    const state = reduce(play(3), { type: "next" });
    expect(currentSong(state).id).toBe("d");
    expect(state.isPlaying).toBe(false);
  });

  it("volta ao início quando repete a lista toda", () => {
    const state = reduce(play(3), { type: "cycleRepeat" }, { type: "ended" });
    expect(currentSong(state).id).toBe("a");
    expect(state.isPlaying).toBe(true);
  });

  it("repete a mesma música no modo repetir uma", () => {
    const before = reduce(play(1), { type: "cycleRepeat" }, { type: "cycleRepeat" });
    expect(before.repeat).toBe("one");
    const after = playerReducer(before, { type: "ended" });
    expect(currentSong(after).id).toBe("b");
    expect(after.restartToken).toBe(before.restartToken + 1);
  });

  it("alterna os modos de repetir em ciclo", () => {
    const modes = [1, 2, 3].map(
      (n) => reduce(...Array(n).fill({ type: "cycleRepeat" })).repeat,
    );
    expect(modes).toEqual(["all", "one", "off"]);
  });

  it("no aleatório mantém a música atual e toca todas sem repetir", () => {
    const state = playerReducer(reduce(play(2)), {
      type: "toggleShuffle",
      order: [2, 0, 3, 1],
    });
    expect(currentSong(state).id).toBe("c");

    const played = [currentSong(state).id];
    let next = state;
    for (let i = 0; i < 3; i += 1) {
      next = playerReducer(next, { type: "next" });
      played.push(currentSong(next).id);
    }
    expect(played).toEqual(["c", "a", "d", "b"]);
  });

  it("ao desligar o aleatório volta à ordem original sem trocar de música", () => {
    const shuffled = playerReducer(reduce(play(2)), {
      type: "toggleShuffle",
      order: [2, 0, 3, 1],
    });
    const state = playerReducer(shuffled, { type: "toggleShuffle" });
    expect(currentSong(state).id).toBe("c");
    expect(currentSong(playerReducer(state, { type: "next" })).id).toBe("d");
  });
});

describe("shuffledOrder", () => {
  it("é uma permutação que começa pela faixa atual", () => {
    const order = shuffledOrder(10, 4);
    expect(order[0]).toBe(4);
    expect([...order].sort((a, b) => a - b)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });
});

describe("isSameList", () => {
  it("compara as listas pelos ids, na ordem", () => {
    expect(isSameList(songs, [...songs])).toBe(true);
    expect(isSameList(songs, [...songs].reverse())).toBe(false);
    expect(isSameList([], [])).toBe(false);
  });
});
