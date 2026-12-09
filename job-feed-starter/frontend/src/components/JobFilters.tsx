import { RotateCcw } from "lucide-react";
import { CITIES } from "../lib/constants";

interface CitySelectProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  large?: boolean;
}

export function CitySelect({ id, value, onChange, large = false }: CitySelectProps) {
  return (
    <>
      <label htmlFor={id} className="sr-only">
        City
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`rounded-xl border border-slate-300 bg-white text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 ${
          large ? "px-4 py-3.5 text-base" : "px-3 py-2.5 text-sm"
        }`}
      >
        <option value="">All Cities</option>
        {CITIES.map((city) => (
          <option key={city} value={city}>
            {city}
          </option>
        ))}
      </select>
    </>
  );
}

interface FresherToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function FresherToggle({ checked, onChange }: FresherToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
    >
      <span
        aria-hidden="true"
        className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition ${checked ? "bg-indigo-600" : "bg-slate-300"}`}
      >
        <span
          className={`absolute left-0.5 top-0.5 size-4 rounded-full bg-white shadow transition ${
            checked ? "translate-x-4" : ""
          }`}
        />
      </span>
      Fresher Only
    </button>
  );
}

interface JobFiltersProps {
  city: string;
  fresherOnly: boolean;
  hasActiveFilters: boolean;
  onCityChange: (city: string) => void;
  onFresherChange: (fresherOnly: boolean) => void;
  onClear: () => void;
}

export default function JobFilters({
  city,
  fresherOnly,
  hasActiveFilters,
  onCityChange,
  onFresherChange,
  onClear,
}: JobFiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <CitySelect id="filter-city" value={city} onChange={onCityChange} />
      <FresherToggle checked={fresherOnly} onChange={onFresherChange} />
      <button
        type="button"
        onClick={onClear}
        disabled={!hasActiveFilters}
        className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2.5 text-sm font-medium text-indigo-700 hover:bg-indigo-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:text-slate-400 disabled:hover:bg-transparent"
      >
        <RotateCcw size={15} aria-hidden="true" />
        Clear Filters
      </button>
    </div>
  );
}
