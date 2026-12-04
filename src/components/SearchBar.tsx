import { CloseIcon, SearchIcon } from './Icons';

interface Props {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}

export default function SearchBar({ value, onChange, placeholder = 'Найти приложение' }: Props) {
  return (
    <label className="search">
      <SearchIcon />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        enterKeyHint="search"
        aria-label={placeholder}
      />
      {value && (
        <button type="button" className="icon-btn" onClick={() => onChange('')} aria-label="Очистить поиск">
          <CloseIcon />
        </button>
      )}
    </label>
  );
}
