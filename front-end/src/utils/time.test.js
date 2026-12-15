import { describe, expect, it } from "vitest";
import { formatTime, parseDuration, totalDuration } from "./time.js";

describe("formatTime", () => {
  it("formata segundos como m:ss", () => {
    expect(formatTime(0)).toBe("0:00");
    expect(formatTime(65.9)).toBe("1:05");
    expect(formatTime(600)).toBe("10:00");
  });

  it("trata valores inválidos como zero", () => {
    expect(formatTime(NaN)).toBe("0:00");
    expect(formatTime(-3)).toBe("0:00");
  });
});

describe("parseDuration", () => {
  it("converte m:ss em segundos", () => {
    expect(parseDuration("2:30")).toBe(150);
    expect(parseDuration("lixo")).toBe(0);
  });
});

describe("totalDuration", () => {
  it("soma as durações de uma lista", () => {
    expect(totalDuration([{ duration: "2:30" }, { duration: "3:30" }])).toBe("6 min");
    expect(totalDuration(Array(30).fill({ duration: "2:30" }))).toBe("1 h 15 min");
  });
});
