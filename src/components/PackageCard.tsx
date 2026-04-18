'use client';

import { formatPrice } from '@/lib/zones-data';

interface PackageCardProps {
  id: number;
  name: string;
  price: number;
  description: string;
  includes: string;
  selected: boolean;
  onSelect: (id: number | null) => void;
}

export default function PackageCard({ id, name, price, description, includes, selected, onSelect }: PackageCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(selected ? null : id)}
      className={`text-left w-full p-4 rounded-lg border transition-all ${
        selected
          ? 'border-[var(--accent-gold)] bg-[var(--accent-gold)]/10 shadow-md shadow-[var(--accent-gold)]/10'
          : 'border-[var(--border-color)] bg-[var(--bg-card)] hover:border-[var(--accent-gold)]/50'
      }`}
    >
      <div className="flex items-center justify-between mb-2">
        <h4 className={`font-semibold text-sm ${selected ? 'text-[var(--accent-gold)]' : 'text-[var(--text-primary)]'}`}>
          {name}
        </h4>
        <span className="text-[var(--accent-gold)] font-bold text-sm">{formatPrice(price)}</span>
      </div>
      <p className="text-xs text-[var(--text-secondary)] mb-1">{description}</p>
      <p className="text-xs text-[var(--text-muted)]">Incluye: {includes}</p>
      {selected && (
        <div className="mt-2 flex items-center gap-1 text-xs text-[var(--accent-green)]">
          <span>✓</span> Seleccionado
        </div>
      )}
    </button>
  );
}
