export default function BarList({ rows, emptyText }) {
  if (rows.length === 0) {
    return <p className="hint">{emptyText}</p>;
  }

  return (
    <ul className="bar-list">
      {rows.map((row) => (
        <li key={row.label} className="bar-list__row">
          <span className="bar-list__label">{row.label}</span>
          <span className="bar-list__track" aria-hidden="true">
            <span className="bar-list__fill" style={{ width: row.percent + "%" }}></span>
          </span>
          <span className="bar-list__value">{row.count}</span>
        </li>
      ))}
    </ul>
  );
}
