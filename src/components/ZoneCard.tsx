'use client';

import { ZoneData, getZoneCapacityRange } from '@/lib/zones-data';

const ZONE_ICONS: Record<string, string> = {
  'zona-1': '🪑',
  'zona-2': '🎵',
  'tempasar': '🌺',
  'zona-4': '🍃',
  'bar': '🍸',
  'fuente': '⛲',
  'vip': '👑',
  'templo': '🏛️',
  'tarima': '🎤',
  'pantalla': '📺',
  'suggarnasa': '✨',
};

interface ZoneCardProps {
  zone: ZoneData;
  available: boolean;
  partySize: number;
  onSelect: (slug: string) => void;
}

export default function ZoneCard({ zone, available, partySize, onSelect }: ZoneCardProps) {
  const { min, max } = getZoneCapacityRange(zone);
  const fitsParty = partySize <= max;
  const disabled = !available || !fitsParty;
  const icon = ZONE_ICONS[zone.slug] || '🪑';

  return (
    <button
      onClick={() => !disabled && onSelect(zone.slug)}
      disabled={disabled}
      className={`w-full text-left p-5 rounded-xl border transition-all ${
        disabled
          ? 'border-[var(--border-color)]/50 bg-[var(--bg-card)]/50 opacity-50 cursor-not-allowed'
          : 'border-[var(--border-color)] bg-[var(--bg-card)] hover:border-[var(--accent-gold)] hover:bg-[var(--bg-card-hover)] cursor-pointer'
      }`}
    >
      <div className="flex items-start gap-4">
        <span className="text-3xl">{icon}</span>
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <h3 className={`font-bold ${disabled ? 'text-[var(--text-muted)]' : 'text-[var(--text-primary)]'}`}>
              {zone.name}
            </h3>
            {available && fitsParty ? (
              <span className="text-xs px-2 py-1 rounded-full bg-[var(--accent-green)]/10 text-[var(--accent-green)] font-medium">
                Disponible
              </span>
            ) : !available ? (
              <span className="text-xs px-2 py-1 rounded-full bg-[var(--accent-red)]/10 text-[var(--accent-red)] font-medium">
                Solo Jue-Dom
              </span>
            ) : (
              <span className="text-xs px-2 py-1 rounded-full bg-[var(--accent-amber)]/10 text-[var(--accent-amber)] font-medium">
                Max {max} pers.
              </span>
            )}
          </div>
          <p className="text-xs text-[var(--text-secondary)] mt-1">{zone.description}</p>
          <div className="flex items-center gap-3 mt-2 text-xs text-[var(--text-muted)]">
            <span>👥 {min}-{max} personas</span>
            <span>🪑 {zone.tables.length} mesas</span>
            {zone.canMergeTables && <span className="text-[var(--accent-gold)]">🔗 Mesas combinables</span>}
          </div>
        </div>
      </div>
    </button>
  );
}
