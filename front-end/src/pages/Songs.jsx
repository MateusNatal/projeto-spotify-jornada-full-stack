import { api } from "../api/client.js";
import { useApi } from "../hooks/useApi.js";
import { useDocumentTitle } from "../hooks/useDocumentTitle.js";
import { TrackList } from "../components/TrackList.jsx";
import { PlayListButton } from "../components/PlayListButton.jsx";
import { ErrorState, TrackListSkeleton } from "../components/states.jsx";

export function Songs() {
  useDocumentTitle("Músicas");
  const { data, error, loading, retry } = useApi(api.songs, "songs");

  return (
    <div className="page">
      <div className="page__heading">
        <h1 className="page__title">Músicas</h1>
        {data && <PlayListButton songs={data} label="todas as músicas" />}
      </div>
      {error ? (
        <ErrorState error={error} onRetry={retry} />
      ) : loading ? (
        <TrackListSkeleton count={10} />
      ) : (
        <TrackList songs={data} label="Todas as músicas" />
      )}
    </div>
  );
}
