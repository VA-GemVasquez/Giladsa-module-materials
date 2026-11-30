import { Search } from 'lucide-react';

export default function SearchBar({ value, onChange, placeholder = 'Search lessons...' }) {
  return (
    <div className="lessons-control-wrap">
      <Search
        size={16}
        strokeWidth={1.5}
        aria-hidden="true"
        className="lessons-control-icon-left"
      />
      <input
        type="text"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label="Search lessons by title"
        className="lessons-control"
      />
    </div>
  );
}
