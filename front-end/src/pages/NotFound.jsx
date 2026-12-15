import { useDocumentTitle } from "../hooks/useDocumentTitle.js";
import { NotFoundState } from "../components/states.jsx";

export function NotFound() {
  useDocumentTitle("Página não encontrada");
  return <NotFoundState />;
}
