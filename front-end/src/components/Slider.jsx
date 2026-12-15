/** Range nativo (acessível por teclado) com a parte preenchida estilizada. */
export function Slider({ value, max, onChange, label, valueText, step = 1, className = "" }) {
  const percent = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <input
      type="range"
      className={`slider ${className}`}
      min={0}
      max={max || 0}
      step={step}
      value={Math.min(value, max || 0)}
      onChange={(event) => onChange(Number(event.target.value))}
      aria-label={label}
      aria-valuetext={valueText}
      style={{ "--fill": `${percent}%` }}
    />
  );
}
