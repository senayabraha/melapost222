import React from 'react';
import { Search, X } from 'lucide-react';

export default function SearchBar({ value, onChange, borderless }) {
  return (
    <div className="relative w-full">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder="Search listings by keyword, city..."
        className={`w-full pl-9 pr-9 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none bg-transparent transition-colors ${
          borderless ? '' : 'rounded-xl border border-border bg-card focus:ring-2 focus:ring-primary/30 focus:border-primary shadow-sm'
        }`}
      />
      {value && (
        <button
          onClick={() => onChange('')}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}