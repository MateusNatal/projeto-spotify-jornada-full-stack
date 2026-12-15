import { Link } from "react-router-dom";

export function Section({ title, moreTo, children }) {
  return (
    <section className="section">
      <header className="section__header">
        <h2 className="section__title">{title}</h2>
        {moreTo && (
          <Link to={moreTo} className="section__more">
            Mostrar tudo
          </Link>
        )}
      </header>
      {children}
    </section>
  );
}

export function CardGrid({ children, single = false }) {
  return <div className={`card-grid ${single ? "card-grid--single-row" : ""}`}>{children}</div>;
}
