import { BrowserRouter, Route, Routes } from "react-router-dom";
import { PlayerProvider } from "./player/PlayerProvider.jsx";
import { LibraryProvider } from "./library/LibraryProvider.jsx";
import { Layout } from "./components/Layout.jsx";
import { Home } from "./pages/Home.jsx";
import { Artists } from "./pages/Artists.jsx";
import { Artist } from "./pages/Artist.jsx";
import { Songs } from "./pages/Songs.jsx";
import { Song } from "./pages/Song.jsx";
import { Search } from "./pages/Search.jsx";
import { Library } from "./pages/Library.jsx";
import { NotFound } from "./pages/NotFound.jsx";

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="artists" element={<Artists />} />
        <Route path="artist/:id" element={<Artist />} />
        <Route path="songs" element={<Songs />} />
        <Route path="song/:id" element={<Song />} />
        <Route path="search" element={<Search />} />
        <Route path="library" element={<Library />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export function Providers({ children }) {
  return (
    <LibraryProvider>
      <PlayerProvider>{children}</PlayerProvider>
    </LibraryProvider>
  );
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Providers>
        <AppRoutes />
      </Providers>
    </BrowserRouter>
  );
}
