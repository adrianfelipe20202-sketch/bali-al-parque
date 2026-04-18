'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { ZONES } from '@/lib/zones-data';
import type { DBReservation } from '@/lib/types';
import { TABLE_BLOCK_MINUTES } from '@/lib/types';

interface DisabledTable {
  zone_slug: string;
  table_label: string;
  reason: string | null;
}

export default function AdminMapaPage() {
  const router = useRouter();
  const [token, setToken] = useState('');
  const [reservations, setReservations] = useState<DBReservation[]>([]);
  const [disabledTables, setDisabledTables] = useState<DisabledTable[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedTime, setSelectedTime] = useState('');
  const [selectedZone, setSelectedZone] = useState<string | null>(null);
  const [selectedReservation, setSelectedReservation] = useState<DBReservation | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [togglingTable, setTogglingTable] = useState<string | null>(null);

  const fetchReservations = useCallback(async (t: string, date: string) => {
    try {
      const res = await fetch(`/api/reservations?date=${date}`, {
        headers: { Authorization: `Bearer ${t}` },
      });
      if (res.status === 401) {
        router.push('/admin');
        return;
      }
      const data = await res.json();
      setReservations(data.filter((r: DBReservation) => r.status !== 'cancelled'));
    } catch {
      // Error
    }
  }, [router]);

  const fetchDisabledTables = useCallback(async (t: string) => {
    try {
      const res = await fetch('/api/admin/tables', {
        headers: { Authorization: `Bearer ${t}` },
      });
      if (res.ok) {
        setDisabledTables(await res.json());
      }
    } catch {
      // Error
    }
  }, []);

  useEffect(() => {
    const t = sessionStorage.getItem('bali_admin_token');
    if (!t) { router.push('/admin'); return; }
    setToken(t);
    fetchReservations(t, selectedDate);
    fetchDisabledTables(t);
  }, [router, selectedDate, fetchReservations, fetchDisabledTables]);

  function isTableDisabled(zoneSlug: string, tableLabel: string): boolean {
    return disabledTables.some(d => d.zone_slug === zoneSlug && d.table_label === tableLabel);
  }

  function getTableStatus(zoneSlug: string, tableLabel: string): { reserved: boolean; reservation?: DBReservation } {
    const filtered = selectedTime
      ? reservations.filter(r => {
          const [rh, rm] = r.reservation_time.split(':').map(Number);
          const [th, tm] = selectedTime.split(':').map(Number);
          return Math.abs((rh * 60 + rm) - (th * 60 + tm)) < TABLE_BLOCK_MINUTES;
        })
      : reservations;

    const r = filtered.find(
      res => res.zone_slug === zoneSlug &&
        (res.table_label === tableLabel || (res.merged_tables && res.merged_tables.includes(tableLabel)))
    );
    return r ? { reserved: true, reservation: r } : { reserved: false };
  }

  async function toggleTable(zoneSlug: string, tableLabel: string) {
    const key = `${zoneSlug}:${tableLabel}`;
    setTogglingTable(key);
    const disabled = isTableDisabled(zoneSlug, tableLabel);

    try {
      if (disabled) {
        await fetch('/api/admin/tables', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ zone_slug: zoneSlug, table_label: tableLabel }),
        });
        setDisabledTables(prev => prev.filter(d => !(d.zone_slug === zoneSlug && d.table_label === tableLabel)));
      } else {
        await fetch('/api/admin/tables', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ zone_slug: zoneSlug, table_label: tableLabel }),
        });
        setDisabledTables(prev => [...prev, { zone_slug: zoneSlug, table_label: tableLabel, reason: null }]);
      }
    } catch {
      // Error
    }
    setTogglingTable(null);
  }

  const unassigned = reservations.filter(r => !r.table_label);
  const totalDisabled = disabledTables.length;

  const timeSlots: string[] = [];
  for (let h = 12; h <= 23; h++) {
    timeSlots.push(`${h.toString().padStart(2, '0')}:00`);
    if (h < 23) timeSlots.push(`${h.toString().padStart(2, '0')}:30`);
  }

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      <div className="border-b border-[var(--border-color)] bg-[var(--bg-secondary)]">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-xl">🌴</span>
            <h1 className="text-sm font-bold text-[var(--accent-gold)]">MAPA EN VIVO</h1>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="date"
              value={selectedDate}
              onChange={e => setSelectedDate(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-primary)] text-xs"
            />
            <select
              value={selectedTime}
              onChange={e => setSelectedTime(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-primary)] text-xs"
            >
              <option value="">Todo el dia</option>
              {timeSlots.map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
            <button
              onClick={() => setEditMode(!editMode)}
              className={`text-xs px-3 py-1.5 rounded-lg border transition-colors ${
                editMode
                  ? 'border-[var(--accent-red)] bg-[var(--accent-red)]/10 text-[var(--accent-red)]'
                  : 'border-[var(--border-color)] text-[var(--text-secondary)] hover:border-[var(--accent-gold)]'
              }`}
            >
              {editMode ? 'Salir Edicion' : 'Editar Mesas'}
            </button>
            <button
              onClick={() => router.push('/admin/dashboard')}
              className="text-xs text-[var(--text-muted)] hover:text-[var(--accent-gold)]"
            >
              &larr; Dashboard
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {editMode && (
          <div className="mb-4 p-3 rounded-xl border border-[var(--accent-amber)]/30 bg-[var(--accent-amber)]/5">
            <p className="text-xs text-[var(--accent-amber)] font-semibold">
              Modo edicion — Click en una mesa para activarla/desactivarla
            </p>
            {totalDisabled > 0 && (
              <p className="text-xs text-[var(--text-muted)] mt-1">
                {totalDisabled} mesa(s) deshabilitada(s)
              </p>
            )}
          </div>
        )}

        {unassigned.length > 0 && !editMode && (
          <div className="mb-4 p-3 rounded-xl border border-[var(--accent-amber)]/30 bg-[var(--accent-amber)]/5">
            <p className="text-xs text-[var(--accent-amber)] font-semibold">
              {unassigned.length} reserva(s) sin mesa asignada
            </p>
            <div className="mt-1 space-y-0.5">
              {unassigned.map(r => (
                <p key={r.id} className="text-xs text-[var(--text-secondary)]">
                  {r.reservation_time} — {r.first_name} {r.last_name} ({r.party_size} pers.)
                </p>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-2 mb-6">
          <button
            onClick={() => setSelectedZone(null)}
            className={`text-xs px-3 py-1.5 rounded-lg border transition-colors ${
              !selectedZone
                ? 'border-[var(--accent-gold)] bg-[var(--accent-gold)]/10 text-[var(--accent-gold)]'
                : 'border-[var(--border-color)] text-[var(--text-muted)] hover:border-[var(--accent-gold)]/50'
            }`}
          >
            Todas
          </button>
          {ZONES.map(z => {
            const zoneReservations = reservations.filter(r => r.zone_slug === z.slug).length;
            const zoneDisabled = disabledTables.filter(d => d.zone_slug === z.slug).length;
            return (
              <button
                key={z.slug}
                onClick={() => setSelectedZone(z.slug)}
                className={`text-xs px-3 py-1.5 rounded-lg border transition-colors ${
                  selectedZone === z.slug
                    ? 'border-[var(--accent-gold)] bg-[var(--accent-gold)]/10 text-[var(--accent-gold)]'
                    : 'border-[var(--border-color)] text-[var(--text-muted)] hover:border-[var(--accent-gold)]/50'
                }`}
              >
                {z.name} {zoneReservations > 0 && `(${zoneReservations})`}
                {zoneDisabled > 0 && <span className="text-[var(--accent-red)] ml-0.5">-{zoneDisabled}</span>}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {ZONES.filter(z => !selectedZone || z.slug === selectedZone).map(zone => (
            <div key={zone.slug} className="border border-[var(--border-color)] rounded-xl bg-[var(--bg-card)] overflow-hidden">
              <div className="px-4 py-2 border-b border-[var(--border-color)] bg-[var(--bg-secondary)]">
                <h3 className="text-sm font-semibold text-[var(--accent-gold)]">{zone.name}</h3>
              </div>
              <div className="p-4 grid grid-cols-3 sm:grid-cols-4 gap-2">
                {zone.tables.map(table => {
                  const disabled = isTableDisabled(zone.slug, table.label);
                  const status = getTableStatus(zone.slug, table.label);
                  const isToggling = togglingTable === `${zone.slug}:${table.label}`;

                  if (editMode) {
                    return (
                      <button
                        key={table.label}
                        onClick={() => toggleTable(zone.slug, table.label)}
                        disabled={isToggling}
                        className={`p-2 rounded-lg border text-center transition-all ${
                          disabled
                            ? 'border-[var(--accent-red)] bg-[var(--accent-red)]/15 hover:bg-[var(--accent-red)]/25'
                            : 'border-[var(--accent-green)]/30 bg-[var(--accent-green)]/5 hover:bg-[var(--accent-green)]/15'
                        } ${isToggling ? 'opacity-50' : ''}`}
                      >
                        <p className={`text-xs font-bold ${disabled ? 'text-[var(--accent-red)]' : 'text-[var(--accent-green)]'}`}>
                          {table.label}
                        </p>
                        <p className="text-[10px] text-[var(--text-muted)]">{table.capacity}p</p>
                        <p className={`text-[9px] mt-0.5 font-medium ${disabled ? 'text-[var(--accent-red)]' : 'text-[var(--accent-green)]'}`}>
                          {disabled ? 'INACTIVA' : 'ACTIVA'}
                        </p>
                      </button>
                    );
                  }

                  return (
                    <button
                      key={table.label}
                      onClick={() => status.reservation && setSelectedReservation(status.reservation)}
                      className={`p-2 rounded-lg border text-center transition-all ${
                        disabled
                          ? 'border-gray-600 bg-gray-800/30 opacity-40'
                          : status.reserved
                          ? 'border-[var(--accent-red)] bg-[var(--accent-red)]/10 cursor-pointer hover:bg-[var(--accent-red)]/20'
                          : 'border-[var(--accent-green)]/30 bg-[var(--accent-green)]/5'
                      }`}
                    >
                      <p className={`text-xs font-bold ${
                        disabled ? 'text-gray-500' : status.reserved ? 'text-[var(--accent-red)]' : 'text-[var(--accent-green)]'
                      }`}>
                        {table.label}
                      </p>
                      <p className="text-[10px] text-[var(--text-muted)]">{table.capacity}p</p>
                      {disabled && <p className="text-[8px] text-gray-500">Inactiva</p>}
                      {!disabled && status.reserved && status.reservation && (
                        <p className="text-[9px] text-[var(--accent-amber)] mt-0.5 truncate">
                          {status.reservation.first_name} {status.reservation.reservation_time}
                          {status.reservation.assigned_by_admin && ' [ADM]'}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {selectedReservation && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => setSelectedReservation(null)}>
            <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl p-6 max-w-md w-full" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-[var(--accent-gold)]">Detalle de Reserva</h3>
                <button onClick={() => setSelectedReservation(null)} className="text-[var(--text-muted)] hover:text-[var(--accent-red)]">✕</button>
              </div>
              <div className="space-y-2 text-sm">
                <p><span className="text-[var(--text-muted)]">Nombre:</span> {selectedReservation.first_name} {selectedReservation.last_name}</p>
                <p><span className="text-[var(--text-muted)]">Hora:</span> {selectedReservation.reservation_time}</p>
                <p><span className="text-[var(--text-muted)]">Personas:</span> {selectedReservation.party_size}</p>
                <p><span className="text-[var(--text-muted)]">Mesa:</span> {selectedReservation.merged_tables ? selectedReservation.merged_tables.join(' + ') : selectedReservation.table_label}</p>
                <p><span className="text-[var(--text-muted)]">Telefono:</span> {selectedReservation.phone}</p>
                <p><span className="text-[var(--text-muted)]">Email:</span> {selectedReservation.email}</p>
                {selectedReservation.assigned_by_admin && (
                  <p className="text-xs text-[var(--accent-gold)]">Mesa asignada por administrador</p>
                )}
                {selectedReservation.package_name && (
                  <p><span className="text-[var(--text-muted)]">Paquete:</span> {selectedReservation.package_name}</p>
                )}
                {selectedReservation.special_requests && (
                  <p><span className="text-[var(--text-muted)]">Notas:</span> {selectedReservation.special_requests}</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
