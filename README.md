<h1 align="center">
  <img src="front-end/public/favicon.svg" width="40" align="center" alt="" />
  Sintonia
</h1>

<p align="center">
  Player de música full stack, com fila de reprodução, busca e biblioteca.<br />
  React no front-end, Node.js + Express + MongoDB na API.
</p>

<p align="center">
  <img alt="React" src="https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white" />
  <img alt="Vite" src="https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white" />
  <img alt="Node.js" src="https://img.shields.io/badge/Node.js-22-5fa04e?logo=nodedotjs&logoColor=white" />
  <img alt="Express" src="https://img.shields.io/badge/Express-4-000?logo=express&logoColor=white" />
  <img alt="MongoDB" src="https://img.shields.io/badge/MongoDB-opcional-47a248?logo=mongodb&logoColor=white" />
  <img alt="Testes" src="https://img.shields.io/badge/testes-30%20passando-ff6a3d" />
</p>

<p align="center">
  <a href="https://mateusnatal.github.io/projeto-spotify-jornada-full-stack/"><strong>▶ Abrir o site</strong></a>
  ·
  <a href="#como-rodar">Rodar localmente</a>
  ·
  <a href="#api">Endpoints da API</a>
</p>

![Página inicial do Sintonia](docs/screenshots/home.png)

## Sobre o projeto

O Sintonia nasceu como exercício da Jornada Full Stack, um clone do Spotify. Depois eu reescrevi o projeto do zero para ele virar um produto de verdade:

- **um player que não para:** a música continua tocando enquanto você navega;
- **uma API bem estruturada e testada;**
- **identidade visual própria,** pensada por mim como designer.

| Página do artista | Busca | Celular |
| :---: | :---: | :---: |
| ![Página de artista](docs/screenshots/artista.png) | ![Busca](docs/screenshots/busca.png) | <img src="docs/screenshots/mobile.png" width="220" alt="Versão para celular" /> |

## Funcionalidades

- **Player global:** tocar e pausar, próxima e anterior, barra de progresso clicável, volume com mudo e modos aleatório e repetir (desligado, lista toda ou uma música). A música não para quando você troca de página.
- **Fila de reprodução:** ao tocar a partir de uma lista (artista, busca ou curtidas), as próximas músicas seguem a ordem daquela lista.
- **Busca** de artistas e músicas, sem diferenciar acentos ou maiúsculas ("marilia" encontra "Marília"). O termo fica na URL, então a busca pode ser compartilhada.
- **Músicas curtidas,** salvas no navegador e reunidas em uma playlist.
- **Teclado e sistema:** a barra de espaço toca e pausa. As teclas de mídia e a tela de bloqueio do celular controlam o player (Media Session API).
- **Estados de carregamento, erro e 404,** para nenhuma tela ficar em branco.
- **Responsivo:** barra lateral no desktop, ícones no tablet e navegação inferior com mini-player no celular.
- **Acessível:** navegação por teclado, rótulos para leitores de tela, link "pular para o conteúdo" e respeito a `prefers-reduced-motion`.

## Decisões técnicas

| Decisão | Por quê |
| --- | --- |
| Lógica da fila em um **reducer puro** (`playerReducer.js`), separado do `<audio>` | Próxima, anterior, aleatório e repetir são testados sem navegador. |
| **Dois contextos** no player: estado e progresso | O tempo da música muda várias vezes por segundo. Separado, só a barra de progresso re-renderiza, e não a página inteira. |
| **Repositório** na API, com versão em memória e versão MongoDB | Com a variável `MONGODB_URI` a API usa o MongoDB; sem ela, roda direto com os dados de `/data`. Qualquer pessoa clona e roda sem precisar de banco. |
| **IDs legíveis** (`/artist/marilia-mendonca`) em vez do `_id` do Mongo | URLs bonitas e estáveis, que não mudam se o banco for recriado. |
| **Plano B no front:** se a API não responde em 6 s, ele usa os dados empacotados | O site nunca fica em branco, mesmo com o servidor gratuito "dormindo". Também permite uma versão 100% estática no GitHub Pages. |
| Seed **idempotente** (`upsert` por `id`) | `npm run seed` pode rodar várias vezes sem duplicar nada. |

## Estrutura

```
├── data/                 # artistas e músicas (fonte única para API, seed e front)
├── back-end/
│   ├── src/
│   │   ├── app.js        # rotas Express (testáveis, sem abrir porta)
│   │   ├── repository.js # acesso aos dados: memória ou MongoDB
│   │   ├── seed.js       # popula o MongoDB a partir de /data
│   │   └── server.js     # sobe o servidor
│   └── test/             # testes da API (node:test)
└── front-end/
    └── src/
        ├── api/          # cliente HTTP com timeout, cache e plano B
        ├── player/       # reducer da fila + PlayerProvider (<audio>)
        ├── library/      # músicas curtidas (localStorage)
        ├── components/   # Player, TrackList, Card, estados...
        └── pages/        # Home, Artista, Música, Busca, Biblioteca, 404
```

## API

| Método | Rota | Descrição |
| --- | --- | --- |
| GET | `/api/health` | Status da API e a fonte dos dados (`memory` ou `mongodb`) |
| GET | `/api/artists` | Lista de artistas |
| GET | `/api/artists/:id` | Um artista e as músicas dele |
| GET | `/api/songs?artistId=` | Lista de músicas, com filtro opcional por artista |
| GET | `/api/songs/:id` | Uma música |
| GET | `/api/search?q=` | Busca artistas e músicas |

Rotas inexistentes respondem `404` em JSON.

## Como rodar

Pré-requisito: **Node.js 22+**.

```bash
npm run install:all   # instala back-end e front-end
npm run dev:api       # API em http://localhost:3001/api
npm run dev:web       # site em http://localhost:5173 (em outro terminal)
```

Para usar o MongoDB, copie `back-end/.env.example` para `back-end/.env`, preencha `MONGODB_URI` e rode `npm run seed --prefix back-end`.

### Testes e qualidade

```bash
npm test        # 9 testes da API + 21 do front (reducer, utilitários e fluxos da interface)
npm run lint
```

[![CI e deploy](https://github.com/MateusNatal/projeto-spotify-jornada-full-stack/actions/workflows/ci.yml/badge.svg)](https://github.com/MateusNatal/projeto-spotify-jornada-full-stack/actions/workflows/ci.yml)

O GitHub Actions roda testes e lint a cada push e publica a versão estática no GitHub Pages.

## Deploy

- **Render** (API + site no mesmo serviço): o arquivo `render.yaml` já tem a configuração. Basta criar um Blueprint apontando para o repositório.
- **GitHub Pages** (versão estática, sem API): feito pelo workflow `.github/workflows/ci.yml` e disponível em <https://mateusnatal.github.io/projeto-spotify-jornada-full-stack/>.

## Créditos

Os dados de artistas e músicas (capas e trechos de áudio) vêm do material da Jornada Full Stack, da Hashtag Treinamentos, e pertencem aos seus donos. Este é um projeto de estudo, sem fins comerciais e sem ligação com o Spotify. Os áudios são trechos de demonstração e podem não corresponder à faixa exibida.

---

Feito por **Mateus Natal**.
