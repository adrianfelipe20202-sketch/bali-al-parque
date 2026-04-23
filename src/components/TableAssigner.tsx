'use client';

import { useState } from 'react';
import { ZONES, type ZoneData } from '@/lib/zones-data';
import { canMergeTables, getAdjacentTables } from '@/lib/zone-layouts';
import type { DBReservation } from '@/lib/types';
import { TABLE_BLOCK_MINUTES, formatTime12 } from '@/lib/types';

interface TableAssignerProps {
  reservation: DBReservation;
  existingReservations: DBReservation[];
  zones?: ZoneData[];
  onAssign: (zoneSlug: string, zoneName: string, tableLabel: string, mergedTables: string[] | null, totalCapacity: number) => void;
  onClose: () => void;
}

function getMergedCapacity(zones: ZoneData[], zoneSlug: string, selectedLabels: string[]): number {
  const zone = zones.find(z => z.slug === zoneSlug);
  if (!zone) return 0;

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
  return selectedLabels.length > 1 ? Math.floor(sum * 0.85) : sum;
}

export default function TableAssigner({ reservation, existingReservations, zones = ZONES, onAssign, onClose }: TableAssignerProps) {
  const [selectedZone, setSelectedZone] = useState<string | null>(reservation.zone_slug);
  const [selectedTables, setSelectedTables] = useState<string[]>([]);

  const inactiveStatuses = new Set(['cancelled', 'no_show', 'completed']);
  const occupiedTables = existingReservations
    .filter(r => {
      if (r.id === reservation.id || inactiveStatuses.has(r.status) || r.reservation_date !== reservation.reservation_date) return false;
      const [rh, rm] = r.reservation_time.split(':').map(Number);
      const [th, tm] = reservation.reservation_time.split(':').map(Number);
      return Math.abs((rh * 60 + rm) - (th * 60 + tm)) < TABLE_BLOCK_MINUTES;
    })
    .flatMap(r => r.merged_tables || (r.table_label ? [r.table_label] : []));

  const zone = selectedZone ? zones.find(z => z.slug === selectedZone) : null;

  const totalCapacity = selectedTables.length === 0
    ? 0
    : selectedTables.length === 1
    ? (zone?.tables.find(t => t.label === selectedTables[0])?.capacity || 0)
    : selectedZone ? getMergedCapacity(zones, selectedZone, selectedTables) : 0;

  const canAddTo = new Set<string>();
  if (zone?.canMergeTables && selectedTables.length > 0 && selectedZone) {
    selectedTables.forEach(s => {
      getAdjacentTables(selectedZone, s).forEach(adj => {
        if (!selectedTables.includes(adj) && !occupiedTables.includes(adj)) {
          canAddTo.add(adj);
        }
      });
    });
  }

  function handleTableClick(label: string) {
    if (occupiedTables.includes(label)) return;

    if (zone?.canMergeTables) {
      setSelectedTables(prev => {
        if (prev.includes(label)) return prev.filter(l => l !== label);
        const next = [...prev, label];
        if (selectedZone && !canMergeTables(selectedZone, next)) {
          return prev;
        }
        return next;
      });
    } else {
      setSelectedTables(prev => prev[0] === label ? [] : [label]);
    }
  }

  function handleConfirm() {
    if (!zone || selectedTables.length === 0) return;
    const mergedTables = selectedTables.length > 1 ? selectedTables : null;
    onAssign(zone.slug, zone.name, selectedTables[0], mergedTables, totalCapacity);
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl p-6 max-w-lg w-full max-h-[85vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-[var(--accent-gold)]">Asignar Mesa</h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              {reservation.first_name} {reservation.last_name} — {reservation.party_size} personas — {formatTime12(reservation.reservation_time)}
            </p>
          </div>
          <button onClick={onClose} className="text-[var(--text-muted)] hover:text-[var(--accent-red)] text-lg">✕</button>
        </div>

        {/* Zone selector */}
        <div className="mb-4">
          <p className="text-xs text-[var(--text-muted)] mb-2">Zona</p>
          <div className="flex flex-wrap gap-2">
            {zones.map(z => {
              const zoneOccupied = occupiedTables.filter(t => z.tables.some(zt => zt.label === t)).length;
              const available = z.tables.length - zoneOccupied;
              return (
                <button
                  key={z.slug}
                  onClick={() => { setSelectedZone(z.slug); setSelectedTables([]); }}
                  className={`text-xs px-3 py-1.5 rounded-lg border transition-colors ${
                    selectedZone === z.slug
                      ? 'border-[var(--accent-gold)] bg-[var(--accent-gold)]/10 text-[var(--accent-gold)]'
                      : 'border-[var(--border-color)] text-[var(--text-muted)] hover:border-[var(--accent-gold)]/50'
                  }`}
                >
                  {z.name}
                  {available > 0 && (
                    <span className="ml-1 text-[var(--accent-green)]">({available})</span>
                  )}
                  {z.canMergeTables && <span className="ml-0.5 text-[var(--accent-amber)]">+</span>}
                </button>
              );
            })}
          </div>
        </div>

        {/* Table selector */}
        {zone && (
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs text-[var(--text-muted)]">
                Mesa {zone.canMergeTables && '(puedes seleccionar varias adyacentes)'}
              </p>
              {selectedTables.length > 0 && (
                <button
                  onClick={() => setSelectedTables([])}
                  className="text-[10px] text-[var(--text-muted)] hover:text-[var(--accent-red)]"
                >
                  Limpiar
                </button>
              )}
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {zone.tables.map(table => {
                const isOccupied = occupiedTables.includes(table.label);
                const isSelected = selectedTables.includes(table.label);
                const isAdjacent = canAddTo.has(table.label);
                return (
                  <button
                    key={table.label}
                    onClick={() => handleTableClick(table.label)}
                    disabled={isOccupied}
                    className={`p-2 rounded-lg border text-center transition-all ${
                      isOccupied
                        ? 'border-[var(--accent-red)]/30 bg-[var(--accent-red)]/5 opacity-50 cursor-not-allowed'
                        : isSelected
                        ? 'border-[var(--accent-gold)] bg-[var(--accent-gold)]/10'
                        : isAdjacent
                        ? 'border-[var(--accent-amber)] border-dashed bg-[var(--accent-amber)]/5 hover:bg-[var(--accent-amber)]/10'
                        : 'border-[var(--border-color)] hover:border-[var(--accent-green)]'
                    }`}
                  >
                    <p className={`text-xs font-bold ${
                      isOccupied ? 'text-[var(--accent-red)]'
                      : isSelected ? 'text-[var(--accent-gold)]'
                      : isAdjacent ? 'text-[var(--accent-amber)]'
                      : 'text-[var(--accent-green)]'
                    }`}>
                      {table.label}
                    </p>
                    <p className="text-[10px] text-[var(--text-muted)]">{table.capacity}p</p>
                    {isOccupied && <p className="text-[8px] text-[var(--accent-red)]">Ocupada</p>}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Selection info */}
        {selectedTables.length > 0 && zone && (
          <div className="mb-4 p-3 rounded-lg border border-[var(--accent-gold)]/30 bg-[var(--accent-gold)]/5">
            <p className="text-sm font-semibold text-[var(--accent-gold)]">
              {selectedTables.length === 1
                ? `Mesa ${selectedTables[0]}`
                : `Mesas ${selectedTables.join(' + ')} (pegadas)`
              }
            </p>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              Capacidad: {totalCapacity} personas
              {totalCapacity < reservation.party_size && (
                <span className="text-[var(--accent-red)] ml-2">
                  (insuficiente para {reservation.party_size}, selecciona mas mesas)
                </span>
              )}
              {totalCapacity >= reservation.party_size && (
                <span className="text-[var(--accent-green)] ml-2">OK</span>
              )}
            </p>
          </div>
        )}

        {/* Confirm */}
        <div className="flex gap-2 mt-4">
          <button
            onClick={onClose}
            className="flex-1 py-2 rounded-lg border border-[var(--border-color)] text-[var(--text-secondary)] text-sm"
          >
            Cancelar
          </button>
          <button
            onClick={handleConfirm}
            disabled={selectedTables.length === 0}
            className={`flex-[2] py-2 rounded-lg font-semibold text-sm transition-all ${
              selectedTables.length > 0
                ? 'bg-[var(--accent-gold)] text-[var(--bg-primary)]'
                : 'bg-[var(--border-color)] text-[var(--text-muted)] cursor-not-allowed'
            }`}
          >
            {selectedTables.length === 0
              ? 'Selecciona mesa(s)'
              : selectedTables.length === 1
              ? `Asignar Mesa ${selectedTables[0]}`
              : `Asignar ${selectedTables.length} Mesas`
            }
          </button>
        </div>
      </div>
    </div>
  );
}
