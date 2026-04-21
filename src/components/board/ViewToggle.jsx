import React from 'react';
import { LayoutGrid, List, Map } from 'lucide-react';

const VIEWS = [
  { id: 'board', icon: LayoutGrid, label: 'Board' },
  { id: 'list',  icon: List,        label: 'List'  },
  { id: 'map',   icon: Map,         label: 'Map'   },
];

export default function ViewToggle({ viewMode, onChange }) {
  return (
    <div className="flex items-center bg-muted rounded-lg p-1 gap-0.5">
      {VIEWS.map(({ id, icon: Icon, label }) => (
        <button
          key={id}
          onClick={() => onChange(id)}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-sm font-medium transition-all ${
            viewMode === id
              ? 'bg-card text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          <Icon className="w-4 h-4" />
          <span className="hidden sm:inline">{label}</span>
        </button>
      ))}
    </div>
  );
}