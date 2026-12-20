import { CATEGORIES, SIZES, sizeLabel } from '../utils/format.js';
const FILTER_SIZES = SIZES.filter((s) => !/^\d+$/.test(s)); // só P, M, G, GG e Único

function Chips({ label, options, value, onChange, allLabel, labelFn = (o) => o }) {
  return (
    <div className="chips" role="group" aria-label={label}>
      <button className={`chip ${value === '' ? 'active' : ''}`} onClick={() => onChange('')}>
        {allLabel}
      </button>
      {options.map((o) => (
        <button key={o} className={`chip ${value === o ? 'active' : ''}`} onClick={() => onChange(o)}>
          {labelFn(o)}
        </button>
      ))}
    </div>
  );
}

export default function Filters({ category, size, onCategory, onSize }) {
  return (
    <section className="filters">
      <Chips label="Categoria" options={CATEGORIES} value={category} onChange={onCategory} allLabel="Todas" />
      <Chips label="Tamanho" options={FILTER_SIZES} value={size} onChange={onSize} allLabel="Todos os tamanhos" labelFn={sizeLabel} />
    </section>
  );
}
