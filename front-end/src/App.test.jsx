import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { AppRoutes, Providers } from "./App.jsx";

// Sem servidor nos testes: a API "cai" e o app usa os dados locais.
beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(() => Promise.reject(new Error("offline"))));
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Providers>
        <AppRoutes />
      </Providers>
    </MemoryRouter>,
  );
}

describe("Sintonia", () => {
  it("mostra artistas e músicas na home mesmo com a API fora do ar", async () => {
    renderAt("/");
    expect(await screen.findByRole("heading", { name: "Henrique & Juliano" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Músicas populares" })).toBeInTheDocument();
  });

  it("toca as músicas do artista e mostra a faixa no player", async () => {
    const user = userEvent.setup();
    renderAt("/artist/marilia-mendonca");

    await user.click(
      await screen.findByRole("button", { name: "Tocar músicas de Marília Mendonça" }),
    );

    const player = screen.getByRole("contentinfo", { name: "Player" });
    expect(within(player).getByRole("link", { name: "Leão" })).toBeInTheDocument();

    await user.click(within(player).getByRole("button", { name: "Próxima música" }));
    expect(within(player).getByRole("link", { name: "Dois Enganados" })).toBeInTheDocument();
  });

  it("guarda músicas curtidas na biblioteca", async () => {
    const user = userEvent.setup();
    renderAt("/artist/nattan");

    const [firstLike] = await screen.findAllByRole("button", { name: /^Curtir / });
    await user.click(firstLike);

    expect(firstLike).toHaveAttribute("aria-pressed", "true");
    expect(JSON.parse(localStorage.getItem("sintonia:liked"))).toHaveLength(1);
    expect(screen.getByRole("link", { name: "Músicas curtidas: 1" })).toBeInTheDocument();
  });

  it("busca sem diferenciar acentos", async () => {
    renderAt("/search?q=marilia");
    expect(await screen.findByRole("heading", { name: "Marília Mendonça" })).toBeInTheDocument();
  });

  it("mostra a página 404 para artista inexistente", async () => {
    renderAt("/artist/nao-existe");
    expect(await screen.findByText("Não encontramos esta página")).toBeInTheDocument();
  });

  it("mostra a página 404 para rota desconhecida", () => {
    renderAt("/qualquer-coisa");
    expect(screen.getByText("404")).toBeInTheDocument();
  });
});
