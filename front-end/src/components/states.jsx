import { Link } from "react-router-dom";
import { RotateCw, TriangleAlert } from "lucide-react";
import { NotFoundError } from "../api/client.js";

export function CardGridSkeleton({ count = 6, round = false }) {
  return (
    <div className="card-grid" aria-busy="true" aria-label="Carregando">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="card card--skeleton">
          <div className={`skeleton skeleton--media ${round ? "skeleton--round" : ""}`} />
          <div className="skeleton skeleton--line" />
          <div className="skeleton skeleton--line skeleton--short" />
        </div>
      ))}
    </div>
  );
}

export function TrackListSkeleton({ count = 6 }) {
  return (
    <div className="tracklist" aria-busy="true" aria-label="Carregando">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="track track--skeleton">
          <div className="skeleton skeleton--thumb" />
          <div className="skeleton skeleton--line" />
        </div>
      ))}
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="page" aria-busy="true" aria-label="Carregando">
      <div className="skeleton skeleton--hero" />
      <TrackListSkeleton />
    </div>
  );
}

export function ErrorState({ error, onRetry }) {
  if (error instanceof NotFoundError) return <NotFoundState />;
  return (
    <div className="state" role="alert">
      <TriangleAlert size={40} aria-hidden="true" />
      <h2>Algo deu errado</h2>
      <p>Não foi possível carregar este conteúdo. Verifique sua conexão.</p>
      <button type="button" className="button" onClick={onRetry}>
        <RotateCw size={16} aria-hidden="true" /> Tentar de novo
      </button>
    </div>
  );
}

export function NotFoundState() {
  return (
    <div className="state">
      <p className="state__code">404</p>
      <h2>Não encontramos esta página</h2>
      <p>O link pode estar errado, ou o conteúdo não existe mais.</p>
      <Link to="/" className="button">
        Voltar para o início
      </Link>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, children }) {
  return (
    <div className="state">
      {Icon && <Icon size={40} aria-hidden="true" />}
      <h2>{title}</h2>
      {children}
    </div>
  );
}
