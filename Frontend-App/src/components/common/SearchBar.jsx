// Reusable search input placed inside individual module toolbars.
import { Search } from "lucide-react";

export default function SearchBar({ value, onChange, placeholder, ariaLabel }) {
  return (
    <label className="toolbar-search">
      <Search size={15} />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel ?? placeholder}
      />
    </label>
  );
}
