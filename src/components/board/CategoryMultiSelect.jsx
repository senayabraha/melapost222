import React from 'react';
import { CATEGORY_OPTIONS, CATEGORY_COLORS } from '@/lib/categories';
import { Badge } from '@/components/ui/badge';
import { X } from 'lucide-react';

const MAX = 3;

export default function CategoryMultiSelect({ value = [], onChange }) {
  const toggle = (cat) => {
    if (value.includes(cat)) {
      onChange(value.filter(v => v !== cat));
    } else {
      if (value.length >= MAX) return;
      onChange([...value, cat]);
    }
  };

  return (
    <div className="space-y-3">
      {/* Selected badges */}
      {value.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {value.map(cat => {
            const opt = CATEGORY_OPTIONS.find(o => o.value === cat);
            return (
              <button
                key={cat}
                type="button"
                onClick={() => toggle(cat)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border transition-all ${CATEGORY_COLORS[cat] || 'bg-slate-100 text-slate-700 border-slate-300'}`}
              >
                {opt?.label || cat}
                <X className="w-3 h-3 opacity-60" />
              </button>
            );
          })}
        </div>
      )}

      {/* Grid of options */}
      <div className="flex flex-wrap gap-1.5">
        {CATEGORY_OPTIONS.map(opt => {
          const selected = value.includes(opt.value);
          const disabled = !selected && value.length >= MAX;
          return (
            <button
              key={opt.value}
              type="button"
              disabled={disabled}
              onClick={() => toggle(opt.value)}
              className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-all ${
                selected
                  ? `${CATEGORY_COLORS[opt.value] || 'bg-slate-100 text-slate-700 border-slate-300'} ring-2 ring-offset-1 ring-primary/40`
                  : disabled
                    ? 'bg-muted text-muted-foreground border-border opacity-40 cursor-not-allowed'
                    : 'bg-background text-foreground border-border hover:bg-muted'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
      <p className="text-xs text-muted-foreground">Select up to {MAX} categories. {value.length}/{MAX} selected.</p>
    </div>
  );
}