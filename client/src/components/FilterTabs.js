import React from 'react';
import './FilterTabs.css';

export default function FilterTabs({ options, active, onChange }) {
  return (
    <div className="filter-chips" role="tablist" aria-label="Filter chats">
      {options.map((opt) => (
        <button
          key={opt.id}
          type="button"
          role="tab"
          aria-selected={active === opt.id}
          className={`filter-chip ${active === opt.id ? 'active' : ''}`}
          onClick={() => onChange(opt.id)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
