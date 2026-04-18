'use client';

import { useState } from 'react';
import { ZoneData } from '@/lib/zones-data';
import { ZONE_LAYOUTS, canMergeTables, getAdjacentTables } from '@/lib/zone-layouts';

interface TableMapProps {
  zone: ZoneData;
  reservedTables: string[];
  partySize: number;
  onConfirm: (tables: string[], totalCapacity: number) => void;
}

function getMergedCapacity(zone: ZoneData, selectedLabels: string[]): number {
  if (zone.mergeRules) {
    const sorted = [...selectedLabels].sort();
    for (const rule of zone.mergeRules) {
      const ruleSorted = [...rule.tables].sort();
      if (sorted.length === ruleSorted.length && sorted.every((v, i) => v === ruleSorted[i])) {
        return rule.mergedCapacity;
      }
    }
  }
  const sum = zone.tables
    .filter(t => selectedLabels.includes(t.label))
    .reduce((acc, t) => acc + t.capacity, 0);
  return Math.floor(sum * 0.85);
}

export default function TableMap({ zone, reservedTables, partySize, onConfirm }: TableMapProps) {
  const [selected, setSelected] = useState<string[]>([]);
  const [mergeError, setMergeError] = useState('');
  const layout = ZONE_LAYOUTS[zone.slug];

  if (!layout) return <p className="text-[var(--accent-red)]">Layout no disponible</p>;

  function handleTableClick(label: string) {
    if (reservedTables.includes(label)) return;
    setMergeError('');

    if (zone.canMergeTables) {
      setSelected(prev => {
        if (prev.includes(label)) return prev.filter(l => l !== label);
        const next = [...prev, label];
        if (!canMergeTables(zone.slug, next)) {
          setMergeError(`No se puede pegar ${label} con las mesas seleccionadas. Solo mesas adyacentes se pueden unir.`);
          return prev;
        }
        return next;
      });
    } else {
      setSelected(prev => prev[0] === label ? [] : [label]);
    }
  }

  const totalCapacity = selected.length === 0
    ? 0
    : selected.length === 1
    ? (zone.tables.find(t => t.label === selected[0])?.capacity || 0)
    : getMergedCapacity(zone, selected);

  const exactRule = zone.mergeRules?.find(r => {
    const sorted = [...selected].sort();
    const ruleSorted = [...r.tables].sort();
    return sorted.length === ruleSorted.length && sorted.every((v, i) => v === ruleSorted[i]);
  });

  // Determine which tables can be added to current selection
  const canAddTo = new Set<string>();
  if (zone.canMergeTables && selected.length > 0) {
    selected.forEach(s => {
      getAdjacentTables(zone.slug, s).forEach(adj => {
        if (!selected.includes(adj) && !reservedTables.includes(adj)) {
          canAddTo.add(adj);
        }
      });
    });
  }

  return (
    <div>
      {/* Legend */}
      <div className="flex items-center gap-4 mb-4 text-xs flex-wrap">
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-3 rounded-sm bg-[#1a3a2a] border border-[var(--accent-green)]" />
          <span className="text-[var(--text-secondary)]">Disponible</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-3 rounded-sm bg-[#3a2a10] border-2 border-[var(--accent-gold)]" />
          <span className="text-[var(--text-secondary)]">Seleccionada</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-3 rounded-sm bg-[#3a1a1a] border border-[var(--accent-red)] opacity-70" />
          <span className="text-[var(--text-secondary)]">Reservada</span>
        </div>
        {zone.canMergeTables && (
          <div className="flex items-center gap-1.5">
            <div className="w-4 h-3 rounded-sm border-2 border-dashed border-[var(--accent-amber)]" />
            <span className="text-[var(--text-secondary)]">Pegable</span>
          </div>
        )}
      </div>

      {/* Map */}
      <div className="border border-[var(--border-color)] rounded-xl bg-[var(--bg-secondary)] overflow-hidden">
        <div className="text-center py-2 border-b border-[var(--border-color)] bg-[var(--bg-card)]">
          <p className="text-xs text-[var(--accent-gold)] tracking-widest uppercase font-semibold">
            — {zone.name} — Vista Superior —
          </p>
        </div>

        <div className="overflow-x-auto p-4">
          <svg
            viewBox={layout.viewBox}
            className="w-full max-w-[600px] mx-auto"
            style={{ maxHeight: '500px' }}
          >
            {/* Background */}
            <defs>
              <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
                <path d="M 30 0 L 0 0 0 30" fill="none" stroke="var(--border-color)" strokeWidth="0.3" opacity="0.2" />
              </pattern>
            </defs>

            {/* Zone outline */}
            {layout.shape === 'circle' ? (
              <>
                {/* Circle background */}
                <circle cx={200} cy={200} r={195} fill="none" stroke="var(--border-color)" strokeWidth="1.5" opacity="0.5" />
                {/* Inner fountain circle */}
                <circle cx={200} cy={200} r={55} fill="var(--bg-card)" stroke="var(--accent-gold)" strokeWidth="1" opacity="0.4" />
                <text x={200} y={205} textAnchor="middle" className="text-[11px] font-semibold" fill="var(--accent-gold)" opacity="0.6">
                  {layout.centerLabel}
                </text>
              </>
            ) : layout.outlinePath ? (
              <path d={layout.outlinePath} fill="none" stroke="var(--border-color)" strokeWidth="1.5" opacity="0.4" />
            ) : null}

            {/* Center label for non-circle */}
            {layout.centerLabel && layout.shape !== 'circle' && (
              <text
                x={layout.viewBox.split(' ').map(Number)[2] / 2}
                y={20}
                textAnchor="middle"
                className="text-[12px] font-semibold"
                fill="var(--accent-gold)"
                opacity="0.4"
              >
                {layout.centerLabel}
              </text>
            )}

            {/* Tables */}
            {layout.tables.map(pos => {
              const isReserved = reservedTables.includes(pos.label);
              const isSelected = selected.includes(pos.label);
              const isAdjacentHint = canAddTo.has(pos.label);
              const stateClass = isReserved ? 'table-reserved' : isSelected ? 'table-selected' : 'table-available';

              return (
                <g
                  key={pos.label}
                  onClick={() => handleTableClick(pos.label)}
                  style={{ cursor: isReserved ? 'not-allowed' : 'pointer' }}
                >
                  {/* Adjacency glow hint */}
                  {isAdjacentHint && !isReserved && (
                    <rect
                      x={pos.x - 4}
                      y={pos.y - 4}
                      width={pos.w + 8}
                      height={pos.h + 8}
                      rx={10}
                      fill="none"
                      stroke="var(--accent-amber)"
                      strokeWidth="2"
                      strokeDasharray="6 3"
                      opacity="0.7"
                    >
                      <animate attributeName="stroke-dashoffset" values="0;18" dur="1.5s" repeatCount="indefinite" />
                    </rect>
                  )}

                  {/* Table shape */}
                  <rect
                    x={pos.x}
                    y={pos.y}
                    width={pos.w}
                    height={pos.h}
                    rx={pos.type === 'tablon' ? 3 : 6}
                    className={stateClass}
                  />

                  {/* Chair dots - top & bottom */}
                  {[
                    { cx: pos.x + pos.w * 0.3, cy: pos.y - 5 },
                    { cx: pos.x + pos.w * 0.7, cy: pos.y - 5 },
                    { cx: pos.x + pos.w * 0.3, cy: pos.y + pos.h + 5 },
                    { cx: pos.x + pos.w * 0.7, cy: pos.y + pos.h + 5 },
                  ].map((chair, ci) => (
                    <circle
                      key={ci}
                      cx={chair.cx}
                      cy={chair.cy}
                      r={3.5}
                      fill={isReserved ? '#5a2a2a' : isSelected ? '#5a4a20' : '#2a4a3a'}
                      stroke={isReserved ? 'var(--accent-red)' : isSelected ? 'var(--accent-gold)' : 'var(--accent-green)'}
                      strokeWidth={0.8}
                      opacity={isReserved ? 0.4 : 0.6}
                    />
                  ))}

                  {/* Table label */}
                  <text
                    x={pos.x + pos.w / 2}
                    y={pos.y + pos.h / 2 - 4}
                    textAnchor="middle"
                    className="text-[10px] font-bold"
                    fill={isReserved ? '#aa5555' : isSelected ? 'var(--accent-gold)' : 'var(--accent-green)'}
                  >
                    {pos.label}
                  </text>
                  <text
                    x={pos.x + pos.w / 2}
                    y={pos.y + pos.h / 2 + 9}
                    textAnchor="middle"
                    className="text-[8px]"
                    fill="var(--text-muted)"
                  >
                    {pos.capacity} pers.
                  </text>

                  {/* Status below table */}
                  <text
                    x={pos.x + pos.w / 2}
                    y={pos.y + pos.h + 18}
                    textAnchor="middle"
                    className="text-[7px] font-semibold"
                    fill={isReserved ? 'var(--accent-red)' : isSelected ? 'var(--accent-gold)' : 'var(--accent-green)'}
                  >
                    {isReserved ? 'RESERVADA' : isSelected ? 'ELEGIDA' : 'LIBRE'}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Merge error */}
      {mergeError && (
        <div className="mt-3 p-3 rounded-lg border border-[var(--accent-red)]/30 bg-[var(--accent-red)]/5">
          <p className="text-xs text-[var(--accent-red)]">⚠️ {mergeError}</p>
        </div>
      )}

      {/* Selection info */}
      {selected.length > 0 && (
        <div className="mt-4 p-4 rounded-lg border border-[var(--accent-gold)]/30 bg-[var(--accent-gold)]/5">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <p className="text-sm font-semibold text-[var(--accent-gold)]">
                {selected.length === 1 ? `Mesa ${selected[0]}` : `Mesas ${selected.join(' + ')} (pegadas)`}
              </p>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                Capacidad: {totalCapacity} personas
                {selected.length > 1 && !exactRule && ' (estimado)'}
                {exactRule && ` — ${exactRule.description}`}
              </p>
              {totalCapacity < partySize && (
                <p className="text-xs text-[var(--accent-red)] mt-1">
                  Capacidad insuficiente para {partySize} personas. Selecciona mas mesas adyacentes.
                </p>
              )}
            </div>
            <button
              onClick={() => { setSelected([]); setMergeError(''); }}
              className="text-xs text-[var(--text-muted)] hover:text-[var(--accent-red)] transition-colors"
            >
              Limpiar
            </button>
          </div>
        </div>
      )}

      {/* Merge hint */}
      {zone.canMergeTables && selected.length === 0 && (
        <p className="mt-3 text-xs text-[var(--accent-amber)]">
          🔗 Esta zona permite pegar mesas adyacentes. Selecciona una mesa y las mesas vecinas se resaltaran.
        </p>
      )}

      {/* Large group warning */}
      {partySize >= 15 && (
        <div className="mt-3 border border-[var(--accent-amber)]/30 bg-[var(--accent-amber)]/5 rounded-lg p-3">
          <p className="text-xs text-[var(--accent-amber)]">
            Para reservas de 15+ personas, te recomendamos confirmar con un asesor para garantizar
            la mejor distribucion de mesas.
          </p>
        </div>
      )}

      {/* Confirm button */}
      <button
        onClick={() => selected.length > 0 && onConfirm(selected, totalCapacity)}
        disabled={selected.length === 0}
        className={`mt-6 w-full py-4 rounded-xl font-bold text-lg transition-all ${
          selected.length === 0
            ? 'bg-[var(--border-color)] text-[var(--text-muted)] cursor-not-allowed'
            : 'bg-[var(--accent-gold)] text-[var(--bg-primary)] hover:bg-[var(--accent-gold-light)]'
        }`}
      >
        {selected.length === 0 ? 'Selecciona una mesa' : 'Confirmar Seleccion'}
      </button>
    </div>
  );
}
