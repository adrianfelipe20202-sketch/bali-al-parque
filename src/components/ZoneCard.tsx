'use client';

import { useState, useEffect } from 'react';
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

const ZONE_PHOTOS: Record<string, { gradient: string; features: string[] }[]> = {
  'zona-1': [
    { gradient: 'from-[#dcebd8] to-[#efe7ce]', features: ['Zona principal', 'Mesas de 2 a 8 personas', 'Ambiente acogedor'] },
    { gradient: 'from-[#efe7ce] to-[#dcebd8]', features: ['Variedad de mesas', 'Ideal para parejas y familias', 'Vista al restaurante'] },
  ],
  'zona-2': [
    { gradient: 'from-purple-900/80 to-pink-900/60', features: ['Cerca de la tarima', 'Musica en vivo', 'Ambiente festivo'] },
    { gradient: 'from-pink-900/70 to-purple-900/50', features: ['Vista al show', 'Grupos medianos', 'Experiencia unica'] },
  ],
  'tempasar': [
    { gradient: 'from-rose-900/80 to-orange-900/60', features: ['Junto a la tarima', 'Mesas combinables', 'Hasta 35 personas'] },
    { gradient: 'from-orange-900/70 to-rose-900/50', features: ['Grupos grandes', 'Tablones amplios', 'Ideal para celebraciones'] },
  ],
  'zona-4': [
    { gradient: 'from-green-900/80 to-teal-900/60', features: ['Zona intima', 'Grupos pequenos', 'Ambiente tranquilo'] },
    { gradient: 'from-teal-900/70 to-green-900/50', features: ['Mesas para 4-5', 'Rodeada de naturaleza', 'Espacio reservado'] },
  ],
  'bar': [
    { gradient: 'from-amber-800/80 to-red-900/60', features: ['Zona del bar', 'Tablones grandes', 'Hasta 30 personas'] },
    { gradient: 'from-red-900/70 to-amber-800/50', features: ['Cocteles artesanales', 'Ambiente vibrante', 'Mesas combinables'] },
  ],
  'fuente': [
    { gradient: 'from-cyan-900/80 to-blue-900/60', features: ['Junto a la fuente', 'Mesas intimas', 'Parejas y grupos de 3'] },
    { gradient: 'from-blue-900/70 to-cyan-900/50', features: ['11 mesas disponibles', 'Sonido del agua', 'Ambiente romantico'] },
  ],
  'vip': [
    { gradient: 'from-yellow-700/80 to-amber-900/60', features: ['Zona exclusiva', 'Servicio premium', 'Solo Jue a Dom'] },
    { gradient: 'from-amber-900/70 to-yellow-700/50', features: ['Mesas combinables', 'Hasta 20 personas', 'Experiencia VIP'] },
  ],
  'templo': [
    { gradient: 'from-stone-800/80 to-slate-900/60', features: ['Ambiente unico', 'Zona reservada', 'Solo Jue a Dom'] },
    { gradient: 'from-slate-900/70 to-stone-800/50', features: ['Mesas intimas', 'Decoracion tematica', 'Espacio exclusivo'] },
  ],
  'tarima': [
    { gradient: 'from-red-900/80 to-pink-900/60', features: ['Junto al show', 'Mesa especial de 12', 'Primera fila'] },
    { gradient: 'from-pink-900/70 to-red-900/50', features: ['Experiencia inmersiva', 'Vista privilegiada', 'Grupo grande'] },
  ],
  'pantalla': [
    { gradient: 'from-indigo-900/80 to-violet-900/60', features: ['Pantalla gigante', 'Eventos deportivos', 'Solo Jue a Dom'] },
    { gradient: 'from-violet-900/70 to-indigo-900/50', features: ['Mesa para 20 personas', 'Eventos especiales', 'Vista panoramica'] },
  ],
  'suggarnasa': [
    { gradient: 'from-fuchsia-900/80 to-purple-900/60', features: ['Ambiente exclusivo', 'Mesas para parejas', 'Solo Jue a Dom'] },
    { gradient: 'from-purple-900/70 to-fuchsia-900/50', features: ['Espacio intimo', 'Decoracion especial', '4 mesas de 2'] },
  ],
};

interface ZoneCardProps {
  zone: ZoneData;
  available: boolean;
  partySize: number;
  onSelect: (slug: string) => void;
  disabledZone?: boolean;
}

export default function ZoneCard({ zone, available, partySize, onSelect, disabledZone }: ZoneCardProps) {
  const { min, max } = getZoneCapacityRange(zone);
  const fitsParty = partySize <= max;
  const disabled = !available || !fitsParty || disabledZone;
  const icon = ZONE_ICONS[zone.slug] || '🪑';
  const photos = ZONE_PHOTOS[zone.slug] || [{ gradient: 'from-[#e9eddc] to-[#f2e8d7]', features: ['Zona disponible'] }];
  const [currentPhoto, setCurrentPhoto] = useState(0);

  useEffect(() => {
    if (disabled || photos.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentPhoto(prev => (prev + 1) % photos.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [disabled, photos.length]);

  return (
    <button
      onClick={() => !disabled && onSelect(zone.slug)}
      disabled={disabled}
      className={`w-full text-left rounded-xl border overflow-hidden transition-all ${
        disabled
          ? 'border-[var(--border-color)]/60 bg-[var(--bg-card)]/60 opacity-60 cursor-not-allowed'
          : 'border-[var(--border-color)] bg-[var(--bg-card)] hover:border-[var(--accent-green)] hover:bg-[var(--bg-card-hover)] cursor-pointer shadow-sm'
      }`}
    >
      {/* Photo carousel */}
      <div className="relative h-24 overflow-hidden">
        {photos.map((photo, i) => (
          <div
            key={i}
            className={`absolute inset-0 bg-gradient-to-r ${photo.gradient} flex items-center justify-center transition-opacity duration-700 ${
              i === currentPhoto ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <div className="flex items-center gap-3 px-6">
              <span className="text-4xl drop-shadow-lg">{icon}</span>
              <div className="space-y-0.5">
                {photo.features.map((f, j) => (
                  <p key={j} className="text-[11px] text-[var(--text-secondary)] font-medium">
                    {f}
                  </p>
                ))}
              </div>
            </div>
          </div>
        ))}
        {photos.length > 1 && !disabled && (
          <div className="absolute bottom-1.5 right-3 flex gap-1">
            {photos.map((_, i) => (
              <div key={i} className={`w-1.5 h-1.5 rounded-full transition-all ${
                i === currentPhoto ? 'bg-[var(--accent-green)]' : 'bg-[var(--accent-green)]/30'
              }`} />
            ))}
          </div>
        )}
        {disabledZone && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="text-sm font-bold text-[var(--accent-red)]">ZONA DESACTIVADA</span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-4">
        <div className="flex items-center justify-between">
          <h3 className={`font-bold ${disabled ? 'text-[var(--text-muted)]' : 'text-[var(--text-primary)]'}`}>
            {zone.name}
          </h3>
          {disabledZone ? (
            <span className="text-xs px-2 py-1 rounded-full bg-[var(--accent-red)]/10 text-[var(--accent-red)] font-medium">
              No disponible
            </span>
          ) : available && fitsParty ? (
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
          {zone.canMergeTables && <span className="text-[var(--accent-gold)]">🔗 Combinables</span>}
        </div>
      </div>
    </button>
  );
}
