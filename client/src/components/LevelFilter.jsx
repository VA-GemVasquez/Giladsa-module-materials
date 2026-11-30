import { Layers, ChevronDown } from 'lucide-react';

export default function LevelFilter({ modules, value, onChange }) {
  return (
    <div className="lessons-control-wrap">
      <Layers
        size={16}
        strokeWidth={1.5}
        aria-hidden="true"
        className="lessons-control-icon-left"
      />
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        aria-label="Filter by level"
        className="lessons-control lessons-select"
      >
        <option value="">All levels</option>
        {modules.map(mod => (
          <option key={mod.id} value={mod.id}>
            L{mod.level_number} — {mod.title}
          </option>
        ))}
      </select>
      <ChevronDown
        size={16}
        strokeWidth={1.5}
        aria-hidden="true"
        className="lessons-control-icon-right"
      />
    </div>
  );
}
