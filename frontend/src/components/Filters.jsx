import { sizeLabel } from '../utils/format.js';

export default function Filters({ size, onSize, onClear, onClose }) {
  return (
    <>
      <button className="filter-scrim" type="button" onClick={onClose} aria-label="Fechar filtros" />
      <aside className="filter-panel" aria-label="Filtros" aria-modal="true" role="dialog">
        <div className="filter-panel-head">
          <h2>Filtrar</h2>
          <button className="icon-btn" type="button" onClick={onClose} aria-label="Fechar filtros">×</button>
        </div>
        <div className="filter-section">
          <h3>Tamanho</h3>
          <div className="filter-sizes" role="group" aria-label="Tamanho">
            {['P', 'M', 'G', 'GG', 'U'].map((value) => (
              <button
                key={value}
                className={`size ${size === value ? 'active' : ''}`}
                type="button"
                aria-pressed={size === value}
                onClick={() => onSize(size === value ? '' : value)}
              >
                {sizeLabel(value)}
              </button>
            ))}
          </div>
        </div>
        <button className="btn outline clear-filters" type="button" onClick={onClear}>Limpar</button>
      </aside>
    </>
  );
}
