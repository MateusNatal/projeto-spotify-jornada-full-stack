import { api } from "../api/client.js";
import { useApi } from "../hooks/useApi.js";
import { useDocumentTitle } from "../hooks/useDocumentTitle.js";
import { CardGrid } from "../components/Section.jsx";
import { ArtistCard } from "../components/cards.jsx";
import { CardGridSkeleton, ErrorState } from "../components/states.jsx";

export function Artists() {
  useDocumentTitle("Artistas");
  const { data, error, loading, retry } = useApi(api.artists, "artists");

  return (
    <div className="page">
      <h1 className="page__title">Artistas</h1>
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
    </div>
  );
}
