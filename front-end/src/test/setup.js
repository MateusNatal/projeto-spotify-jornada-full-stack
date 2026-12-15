import "@testing-library/jest-dom/vitest";
import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

// O jsdom não toca áudio: simulamos o suficiente para os testes.
Object.defineProperty(HTMLMediaElement.prototype, "play", {
  configurable: true,
  value() {
    return Promise.resolve();
  },
});
Object.defineProperty(HTMLMediaElement.prototype, "pause", {
  configurable: true,
  value() {},
});
Object.defineProperty(HTMLMediaElement.prototype, "load", {
  configurable: true,
  value() {},
});

// jsdom também não implementa rolagem.
Element.prototype.scrollTo = function scrollTo() {};
