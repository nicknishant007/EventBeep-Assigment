import { Search } from "lucide-react";

interface SearchBarProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  large?: boolean;
}

export default function SearchBar({ id, value, onChange, large = false }: SearchBarProps) {
  return (
    <div className="relative flex-1">
      <label htmlFor={id} className="sr-only">
        Search by job title
      </label>
      <Search
        size={large ? 20 : 18}
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
      />
      <input
        id={id}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search by job title..."
        autoComplete="off"
        className={`w-full rounded-xl border border-slate-300 bg-white pl-10 pr-3 text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 ${
          large ? "py-3.5 text-base" : "py-2.5 text-sm"
        }`}
      />
    </div>
  );
}
