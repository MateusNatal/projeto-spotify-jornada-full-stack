import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search as SearchIcon, X, SearchX } from "lucide-react";
import { api } from "../api/client.js";
import { useApi } from "../hooks/useApi.js";
import { useDocumentTitle } from "../hooks/useDocumentTitle.js";
import { Section, CardGrid } from "../components/Section.jsx";
import { ArtistCard } from "../components/cards.jsx";
import { TrackList } from "../components/TrackList.jsx";
import { CardGridSkeleton, EmptyState, ErrorState, TrackListSkeleton } from "../components/states.jsx";

const DEBOUNCE_MS = 250;

function Results({ query }) {
  const { data, error, loading, retry } = useApi(() => api.search(query), `search:${query}`);

  if (error) return <ErrorState error={error} onRetry={retry} />;
  if (loading) return <TrackListSkeleton count={5} />;

  if (!data.artists.length && !data.songs.length) {
    return (
      <EmptyState icon={SearchX} title={`Nada encontrado para “${query}”`}>
        <p>Confira a ortografia ou tente outro nome de artista ou música.</p>
      </EmptyState>
    );
  }

  return (
    <>
      {data.songs.length > 0 && (
        <Section title="Músicas">
          <TrackList songs={data.songs} label={`Músicas encontradas para ${query}`} />
        </Section>
      )}
      {data.artists.length > 0 && (
        <Section title="Artistas">
          <CardGrid>
            {data.artists.map((artist) => (
              <ArtistCard key={artist.id} artist={artist} />
            ))}
          </CardGrid>
        </Section>
      )}
    </>
  );
}

function Browse() {
  const { data, error, loading, retry } = useApi(api.artists, "artists");
  return (
    <Section title="Navegue por artistas">
      {error ? (
        <ErrorState error={error} onRetry={retry} />
      ) : loading ? (
        <CardGridSkeleton round count={12} />
      ) : (
        <CardGrid>
          {data.map((artist) => (
            <ArtistCard key={artist.id} artist={artist} />
          ))}
        </CardGrid>
      )}
    </Section>
  );
}

export function Search() {
  const [params, setParams] = useSearchParams();
  const query = params.get("q") ?? "";
  const [text, setText] = useState(query);
  useDocumentTitle(query ? `Busca: ${query}` : "Buscar");

  // Atualiza a URL (e portanto a busca) só depois que a pessoa para de digitar.
  useEffect(() => {
    const timer = setTimeout(() => {
      const next = text.trim();
      if (next !== query) setParams(next ? { q: next } : {}, { replace: true });
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [text, query, setParams]);

  return (
    <div className="page">
      <form className="search" role="search" onSubmit={(event) => event.preventDefault()}>
        <SearchIcon className="search__icon" size={20} aria-hidden="true" />
        <input
          className="search__input"
          type="search"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="O que você quer ouvir?"
          aria-label="Buscar artistas ou músicas"
          autoFocus
        />
        {text && (
          <button type="button" className="icon-button search__clear" onClick={() => setText("")} aria-label="Limpar busca">
            <X size={18} />
          </button>
        )}
      </form>

      {query ? <Results query={query} /> : <Browse />}
    </div>
  );
}
