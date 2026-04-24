'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { ZONES } from '@/lib/zones-data';
import type { DBReservation, AdminCustomTable } from '@/lib/types';
import { TABLE_BLOCK_MINUTES, formatTime12 } from '@/lib/types';

interface DisabledTable {
  zone_slug: string;
  table_label: string;
  reason: string | null;
}

interface DisabledZone {
  zone_slug: string;
  reason: string | null;
}

export default function AdminMapaPage() {
  const router = useRouter();
  const [token, setToken] = useState('');
  const [reservations, setReservations] = useState<DBReservation[]>([]);
  const [disabledTables, setDisabledTables] = useState<DisabledTable[]>([]);
  const [disabledZones, setDisabledZones] = useState<DisabledZone[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedTime, setSelectedTime] = useState('');
  const [selectedZone, setSelectedZone] = useState<string | null>(null);
  const [selectedReservation, setSelectedReservation] = useState<DBReservation | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [togglingTable, setTogglingTable] = useState<string | null>(null);
  const [togglingZone, setTogglingZone] = useState<string | null>(null);
  const [customTables, setCustomTables] = useState<AdminCustomTable[]>([]);
  const [showCustomManager, setShowCustomManager] = useState(false);
  const [creatingCustom, setCreatingCustom] = useState(false);
  const [customError, setCustomError] = useState('');
  const [newTableZone, setNewTableZone] = useState(ZONES[0]?.slug || '');
  const [newTableLabel, setNewTableLabel] = useState('');
  const [newTableCapacity, setNewTableCapacity] = useState(2);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchReservations = useCallback(async (t: string, date: string) => {
    try {
      const res = await fetch(`/api/reservations?date=${date}&lite=1`, {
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

  const fetchDisabledState = useCallback(async (t: string) => {
    try {
      const res = await fetch('/api/admin/tables', {
        headers: { Authorization: `Bearer ${t}` },
      });
      if (res.ok) {
        const data = await res.json();
        setDisabledTables(data.disabled_tables || []);
        setDisabledZones(data.disabled_zones || []);
        setCustomTables(data.custom_tables || []);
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
    fetchDisabledState(t);
  }, [router, selectedDate, fetchReservations, fetchDisabledState]);

  useEffect(() => {
    if (!token) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        fetchReservations(token, selectedDate);
      }
    }, 30000);
    return () => window.clearInterval(timer);
  }, [token, selectedDate, fetchReservations]);

  const zonesWithCustom = useMemo(() => {
    return ZONES.map(zone => {
      const extras = customTables
        .filter(t => t.zone_slug === zone.slug)
        .map(t => ({
          label: t.table_label,
          capacity: t.capacity,
        }));
      if (extras.length === 0) return zone;
      return {
        ...zone,
        tables: [...zone.tables, ...extras],
      };
    });
  }, [customTables]);

  const customByZone = useMemo(() => {
    const map = new Map<string, AdminCustomTable[]>();
    customTables.forEach(t => {
      if (!map.has(t.zone_slug)) map.set(t.zone_slug, []);
      map.get(t.zone_slug)!.push(t);
    });
    return map;
  }, [customTables]);

  function isTableDisabled(zoneSlug: string, tableLabel: string): boolean {
    return disabledTables.some(d => d.zone_slug === zoneSlug && d.table_label === tableLabel);
  }

  function isZoneDisabled(zoneSlug: string): boolean {
    return disabledZones.some(d => d.zone_slug === zoneSlug);
  }

  const activeStatuses = new Set(['pending', 'confirmed', 'seated']);

  function getTableReservations(zoneSlug: string, tableLabel: string): DBReservation[] {
    const active = reservations.filter(r => activeStatuses.has(r.status));
    const filtered = selectedTime
      ? active.filter(r => {
          const [rh, rm] = r.reservation_time.split(':').map(Number);
          const [th, tm] = selectedTime.split(':').map(Number);
          return Math.abs((rh * 60 + rm) - (th * 60 + tm)) < TABLE_BLOCK_MINUTES;
        })
      : active;

    return filtered.filter(
      res => res.zone_slug === zoneSlug &&
        (res.table_label === tableLabel || (res.merged_tables && res.merged_tables.includes(tableLabel)))
    );
  }

  function getTableStatus(zoneSlug: string, tableLabel: string): { reserved: boolean; reservation?: DBReservation; collisions: number } {
    const all = getTableReservations(zoneSlug, tableLabel);
    if (all.length === 0) return { reserved: false, collisions: 0 };
    const seated = all.find(r => r.status === 'seated');
    return { reserved: true, reservation: seated || all[0], collisions: all.length };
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

  async function toggleZone(zoneSlug: string) {
    setTogglingZone(zoneSlug);
    const disabled = isZoneDisabled(zoneSlug);

    try {
      if (disabled) {
        await fetch('/api/admin/tables', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ type: 'zone', zone_slug: zoneSlug }),
        });
        setDisabledZones(prev => prev.filter(d => d.zone_slug !== zoneSlug));
      } else {
        await fetch('/api/admin/tables', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ type: 'zone', zone_slug: zoneSlug }),
        });
        setDisabledZones(prev => [...prev, { zone_slug: zoneSlug, reason: null }]);
      }
    } catch {
      // Error
    }
    setTogglingZone(null);
  }

  async function createCustomTable() {
    const label = newTableLabel.trim().toUpperCase();
    if (!newTableZone || !label) {
      setCustomError('Zona y etiqueta son obligatorias');
      return;
    }
    if (newTableCapacity < 1 || newTableCapacity > 30) {
      setCustomError('La capacidad debe estar entre 1 y 30');
      return;
    }

    setCreatingCustom(true);
    setCustomError('');
    try {
      const res = await fetch('/api/admin/tables', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          type: 'custom_table',
          zone_slug: newTableZone,
          table_label: label,
          capacity: newTableCapacity,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo crear la mesa');
      await fetchDisabledState(token);
      setNewTableLabel('');
      setNewTableCapacity(2);
    } catch (err) {
      setCustomError(err instanceof Error ? err.message : 'Error inesperado');
    }
    setCreatingCustom(false);
  }

  async function deleteCustomTable(zoneSlug: string, tableLabel: string) {
    try {
      const res = await fetch('/api/admin/tables', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          type: 'custom_table',
          zone_slug: zoneSlug,
          table_label: tableLabel,
        }),
      });
      if (!res.ok) return;
      setCustomTables(prev => prev.filter(t => !(t.zone_slug === zoneSlug && t.table_label === tableLabel)));
      setDisabledTables(prev => prev.filter(d => !(d.zone_slug === zoneSlug && d.table_label === tableLabel)));
    } catch {
      // Error deleting custom table
    }
  }

  function getSeatedDuration(seatedAt: string): string {
    const diff = Date.now() - new Date(seatedAt).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}min`;
    return `${Math.floor(mins / 60)}h ${mins % 60}min`;
  }

  async function updateStatus(id: string, status: string, opts?: { free_table?: boolean }) {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/reservations/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status, free_table: opts?.free_table }),
      });
      if (res.ok) {
        const updated = await res.json();
        setReservations(prev => prev.map(r => (r.id === id ? updated : r)));
        if (selectedReservation?.id === id) {
          setSelectedReservation(updated);
        }
        fetchReservations(token, selectedDate);
      } else {
        const err = await res.json().catch(() => ({ error: `Error ${res.status}` }));
        alert(`Error al actualizar: ${err.error || res.statusText}`);
      }
    } catch (e) {
      alert('Error de conexion al actualizar la reserva');
      console.error('updateStatus error:', e);
    }
    setUpdatingId(null);
  }

  const unassigned = reservations.filter(r => !r.table_label);
  const totalDisabled = disabledTables.length;
  const totalDisabledZones = disabledZones.length;

  const timeSlots: string[] = ['11:30'];
  for (let h = 12; h <= 23; h++) {
    timeSlots.push(`${h.toString().padStart(2, '0')}:00`);
    if (h < 23) timeSlots.push(`${h.toString().padStart(2, '0')}:30`);
  }

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      <div className="border-b border-[var(--border-color)] bg-[var(--bg-secondary)]">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-3">
            <span className="text-xl">🌴</span>
            <h1 className="text-sm font-bold text-[var(--accent-gold)]">MAPA EN VIVO</h1>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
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
                <option key={t} value={t}>{formatTime12(t)}</option>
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
              onClick={() => setShowCustomManager(true)}
              className="text-xs px-3 py-1.5 border border-[var(--border-color)] rounded-lg text-[var(--text-secondary)] hover:border-[var(--accent-gold)] transition-colors"
            >
              Mesas extra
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
              Modo edicion — Click en una mesa para activarla/desactivarla. Usa el boton de cada zona para desactivar toda la zona.
            </p>
            {(totalDisabled > 0 || totalDisabledZones > 0) && (
              <p className="text-xs text-[var(--text-muted)] mt-1">
                {totalDisabled > 0 && `${totalDisabled} mesa(s) deshabilitada(s)`}
                {totalDisabled > 0 && totalDisabledZones > 0 && ' | '}
                {totalDisabledZones > 0 && `${totalDisabledZones} zona(s) deshabilitada(s)`}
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
                  {formatTime12(r.reservation_time)} — {r.first_name} {r.last_name} ({r.party_size} pers.)
                  {r.zone_preference && <span className="text-[var(--accent-gold)] ml-1">Prefiere: {r.zone_preference}</span>}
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
          {zonesWithCustom.map(z => {
            const zoneReservations = reservations.filter(r => r.zone_slug === z.slug).length;
            const zoneDisabledTables = disabledTables.filter(d => d.zone_slug === z.slug).length;
            const zoneOff = isZoneDisabled(z.slug);
            return (
              <button
                key={z.slug}
                onClick={() => setSelectedZone(z.slug)}
                className={`text-xs px-3 py-1.5 rounded-lg border transition-colors ${
                  zoneOff
                    ? 'border-[var(--accent-red)]/50 bg-[var(--accent-red)]/5 text-[var(--accent-red)] line-through'
                    : selectedZone === z.slug
                    ? 'border-[var(--accent-gold)] bg-[var(--accent-gold)]/10 text-[var(--accent-gold)]'
                    : 'border-[var(--border-color)] text-[var(--text-muted)] hover:border-[var(--accent-gold)]/50'
                }`}
              >
                {z.name} {zoneReservations > 0 && `(${zoneReservations})`}
                {zoneDisabledTables > 0 && !zoneOff && <span className="text-[var(--accent-red)] ml-0.5">-{zoneDisabledTables}</span>}
                {zoneOff && <span className="ml-0.5">OFF</span>}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {zonesWithCustom.filter(z => !selectedZone || z.slug === selectedZone).map(zone => {
            const zoneOff = isZoneDisabled(zone.slug);
            const zoneReservations = reservations.filter(r => r.zone_slug === zone.slug);
            const zoneAllergies = zoneReservations.filter(r => r.allergies);

            return (
              <div key={zone.slug} className={`border rounded-xl bg-[var(--bg-card)] overflow-hidden ${
                zoneOff ? 'border-[var(--accent-red)]/30 opacity-60' : 'border-[var(--border-color)]'
              }`}>
                <div className={`px-4 py-2 border-b flex items-center justify-between ${
                  zoneOff ? 'border-[var(--accent-red)]/30 bg-[var(--accent-red)]/5' : 'border-[var(--border-color)] bg-[var(--bg-secondary)]'
                }`}>
                  <div className="flex items-center gap-2">
                    <h3 className={`text-sm font-semibold ${zoneOff ? 'text-[var(--accent-red)] line-through' : 'text-[var(--accent-gold)]'}`}>
                      {zone.name}
                    </h3>
                    {zoneOff && <span className="text-[9px] px-1.5 py-0.5 rounded bg-[var(--accent-red)]/10 text-[var(--accent-red)] font-bold">DESACTIVADA</span>}
                  </div>
                  {editMode && (
                    <button
                      onClick={() => toggleZone(zone.slug)}
                      disabled={togglingZone === zone.slug}
                      className={`text-[10px] px-2 py-1 rounded font-semibold transition-colors ${
                        zoneOff
                          ? 'bg-[var(--accent-green)]/10 text-[var(--accent-green)] hover:bg-[var(--accent-green)]/20'
                          : 'bg-[var(--accent-red)]/10 text-[var(--accent-red)] hover:bg-[var(--accent-red)]/20'
                      } ${togglingZone === zone.slug ? 'opacity-50' : ''}`}
                    >
                      {zoneOff ? 'Activar Zona' : 'Desactivar Zona'}
                    </button>
                  )}
                </div>

                {/* Zone allergy warnings */}
                {!editMode && zoneAllergies.length > 0 && (
                  <div className="px-4 py-1.5 bg-[var(--accent-red)]/5 border-b border-[var(--accent-red)]/10">
                    {zoneAllergies.map(r => (
                      <p key={r.id} className="text-[10px] text-[var(--accent-red)]">
                        <span className="font-bold">⚠ {r.first_name}:</span> {r.allergies}
                        {r.table_label && <span className="text-[var(--text-muted)]"> (Mesa {r.table_label})</span>}
                      </p>
                    ))}
                  </div>
                )}

                {/* Zone observations */}
                {!editMode && zoneReservations.filter(r => r.special_requests || r.zone_preference).length > 0 && (
                  <div className="px-4 py-1.5 bg-[var(--accent-amber)]/5 border-b border-[var(--accent-amber)]/10">
                    {zoneReservations.filter(r => r.special_requests).map(r => (
                      <p key={r.id} className="text-[10px] text-[var(--accent-amber)]">
                        <span className="font-semibold">{r.first_name}:</span> {r.special_requests}
                        {r.table_label && <span className="text-[var(--text-muted)]"> (Mesa {r.table_label})</span>}
                      </p>
                    ))}
                  </div>
                )}

                <div className="p-4 grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {zone.tables.map(table => {
                    const disabled = isTableDisabled(zone.slug, table.label);
                    const status = getTableStatus(zone.slug, table.label);
                    const isToggling = togglingTable === `${zone.slug}:${table.label}`;
                    const isSeated = status.reservation?.status === 'seated';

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

                    const hasCollision = status.collisions > 1;

                    return (
                      <div key={table.label} className={`relative rounded-lg border text-center transition-all ${
                        disabled || zoneOff
                          ? 'border-gray-600 bg-gray-800/30 opacity-40'
                          : hasCollision
                          ? 'border-[var(--accent-amber)] bg-[var(--accent-amber)]/10 ring-2 ring-[var(--accent-amber)]/40'
                          : isSeated
                          ? 'border-blue-500 bg-blue-500/10'
                          : status.reserved
                          ? 'border-[var(--accent-red)] bg-[var(--accent-red)]/10'
                          : 'border-[var(--accent-green)]/30 bg-[var(--accent-green)]/5'
                      }`}>
                        {hasCollision && (
                          <div className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[var(--accent-amber)] text-[9px] font-bold text-black flex items-center justify-center z-10" title={`${status.collisions} reservas en esta mesa`}>
                            {status.collisions}
                          </div>
                        )}
                        <button
                          onClick={() => status.reservation && setSelectedReservation(status.reservation)}
                          className="w-full p-2 cursor-pointer"
                        >
                          <p className={`text-xs font-bold ${
                            disabled || zoneOff ? 'text-gray-500'
                            : hasCollision ? 'text-[var(--accent-amber)]'
                            : isSeated ? 'text-blue-400'
                            : status.reserved ? 'text-[var(--accent-red)]'
                            : 'text-[var(--accent-green)]'
                          }`}>
                            {table.label}
                          </p>
                          <p className="text-[10px] text-[var(--text-muted)]">{table.capacity}p</p>
                          {(disabled || zoneOff) && <p className="text-[8px] text-gray-500">Inactiva</p>}
                          {!disabled && !zoneOff && status.reserved && status.reservation && (
                            <>
                              <p className={`text-[9px] mt-0.5 truncate ${isSeated ? 'text-blue-400' : 'text-[var(--accent-amber)]'}`}>
                                {status.reservation.first_name} {formatTime12(status.reservation.reservation_time)}
                              </p>
                              {isSeated && status.reservation.seated_at && (
                                <p className={`text-[8px] font-bold ${
                                  Date.now() - new Date(status.reservation.seated_at).getTime() > 120 * 60000 ? 'text-[var(--accent-red)]' : 'text-blue-400'
                                }`}>
                                  {getSeatedDuration(status.reservation.seated_at)}
                                </p>
                              )}
                              {status.reservation.allergies && (
                                <p className="text-[8px] text-[var(--accent-red)] font-bold">⚠ ALERGIA</p>
                              )}
                              {status.reservation.package_name && (
                                <p className="text-[8px] text-purple-400 font-semibold truncate">{status.reservation.package_name}</p>
                              )}
                            </>
                          )}
                        </button>
                        {!disabled && !zoneOff && status.reserved && status.reservation && (
                          <div className="flex border-t border-[var(--border-color)]">
                            {(status.reservation.status === 'pending' || status.reservation.status === 'confirmed') && (
                              <button
                                onClick={() => updateStatus(status.reservation!.id, 'seated')}
                                disabled={updatingId === status.reservation.id}
                                className="flex-1 py-1 text-[9px] font-bold text-blue-400 hover:bg-blue-500/15 transition-colors disabled:opacity-50"
                              >
                                Sentar
                              </button>
                            )}
                            {status.reservation.status === 'seated' && (
                              <button
                                onClick={() => updateStatus(status.reservation!.id, 'completed', { free_table: true })}
                                disabled={updatingId === status.reservation.id}
                                className="flex-1 py-1 text-[9px] font-bold text-purple-400 hover:bg-purple-500/15 transition-colors disabled:opacity-50"
                              >
                                Liberar
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {selectedReservation && (() => {
          const allForTable = selectedReservation.zone_slug && selectedReservation.table_label
            ? getTableReservations(selectedReservation.zone_slug, selectedReservation.table_label)
            : [selectedReservation];
          const hasCollision = allForTable.length > 1;

          return (
            <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => setSelectedReservation(null)}>
              <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-[var(--accent-gold)]">
                    {hasCollision ? `Mesa ${selectedReservation.table_label} — ${allForTable.length} reservas` : 'Detalle de Reserva'}
                  </h3>
                  <button onClick={() => setSelectedReservation(null)} className="text-[var(--text-muted)] hover:text-[var(--accent-red)]">✕</button>
                </div>

                {hasCollision && (
                  <div className="mb-4 p-2 rounded-lg border border-[var(--accent-amber)]/30 bg-[var(--accent-amber)]/5">
                    <p className="text-[10px] text-[var(--accent-amber)] font-bold">COLISION: {allForTable.length} reservas en la misma mesa. Gestiona el flujo liberando una para sentar la siguiente.</p>
                  </div>
                )}

                <div className={`space-y-4 ${hasCollision ? 'divide-y divide-[var(--border-color)]' : ''}`}>
                  {allForTable.map((res, idx) => {
                    const stLabel = res.status === 'seated' ? 'Sentado' : res.status === 'confirmed' ? 'Confirmada' : res.status === 'pending' ? 'Pendiente' : res.status;
                    return (
                      <div key={res.id} className={idx > 0 ? 'pt-4' : ''}>
                        {hasCollision && (
                          <p className="text-[10px] font-bold text-[var(--text-muted)] uppercase mb-1">Reserva {idx + 1} de {allForTable.length}</p>
                        )}
                        <div className="space-y-1.5 text-sm">
                          <p><span className="text-[var(--text-muted)]">Nombre:</span> {res.first_name} {res.last_name}</p>
                          <p><span className="text-[var(--text-muted)]">Hora:</span> {formatTime12(res.reservation_time)} <span className="text-[var(--text-muted)]">|</span> <span className="text-[var(--text-muted)]">Personas:</span> {res.party_size}</p>
                          <p><span className="text-[var(--text-muted)]">Mesa:</span> {res.merged_tables ? res.merged_tables.join(' + ') : res.table_label}</p>
                          <p><span className="text-[var(--text-muted)]">Tel:</span> {res.phone}</p>
                          <p><span className="text-[var(--text-muted)]">Estado:</span>{' '}
                            <span className={
                              res.status === 'seated' ? 'text-blue-400 font-semibold' :
                              res.status === 'confirmed' ? 'text-[var(--accent-green)]' :
                              res.status === 'completed' ? 'text-purple-400' : ''
                            }>
                              {stLabel}
                            </span>
                          </p>
                          <div className="pt-1 flex flex-wrap gap-2">
                            {(res.status === 'pending' || res.status === 'confirmed') && (
                              <button
                                onClick={() => updateStatus(res.id, 'seated')}
                                disabled={updatingId === res.id}
                                className="text-xs px-3 py-2 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 font-semibold disabled:opacity-50"
                              >
                                Sentar
                              </button>
                            )}
                            {res.status === 'seated' && (
                              <button
                                onClick={() => updateStatus(res.id, 'completed', { free_table: true })}
                                disabled={updatingId === res.id}
                                className="text-xs px-3 py-2 rounded-lg bg-purple-500/10 text-purple-400 hover:bg-purple-500/20 font-semibold disabled:opacity-50"
                              >
                                Liberar mesa
                              </button>
                            )}
                          </div>
                          {res.status === 'seated' && res.seated_at && (
                            <p>
                              <span className="text-[var(--text-muted)]">Tiempo sentado:</span>{' '}
                              <span className={`font-bold ${
                                Date.now() - new Date(res.seated_at).getTime() > 120 * 60000 ? 'text-[var(--accent-red)]' : 'text-blue-400'
                              }`}>
                                {getSeatedDuration(res.seated_at)}
                              </span>
                            </p>
                          )}
                          {res.assigned_by_admin && (
                            <p className="text-xs text-[var(--accent-gold)]">Mesa asignada por admin</p>
                          )}
                          {res.package_name && (
                            <p><span className="text-[var(--text-muted)]">Paquete:</span> <span className="text-purple-400">{res.package_name}</span></p>
                          )}
                          {res.allergies && (
                            <div className="p-2 rounded-lg border border-[var(--accent-red)]/30 bg-[var(--accent-red)]/5">
                              <p className="text-xs font-bold text-[var(--accent-red)]">⚠ ALERGIA: {res.allergies}</p>
                            </div>
                          )}
                          {res.special_requests && (
                            <div className="p-2 rounded-lg border border-[var(--accent-amber)]/20 bg-[var(--accent-amber)]/5">
                              <p className="text-xs text-[var(--accent-amber)]"><span className="font-semibold">Nota:</span> {res.special_requests}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })()}

        {showCustomManager && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => setShowCustomManager(false)}>
            <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-[var(--accent-gold)]">Mesas extra por zona</h3>
                <button onClick={() => setShowCustomManager(false)} className="text-[var(--text-muted)] hover:text-[var(--accent-red)]">✕</button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 mb-3">
                <select
                  value={newTableZone}
                  onChange={e => setNewTableZone(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] text-sm"
                >
                  {ZONES.map(z => (
                    <option key={z.slug} value={z.slug}>{z.name}</option>
                  ))}
                </select>
                <input
                  type="text"
                  value={newTableLabel}
                  onChange={e => setNewTableLabel(e.target.value)}
                  placeholder="Etiqueta (ej: X1)"
                  className="px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] text-sm"
                />
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={newTableCapacity}
                  onChange={e => setNewTableCapacity(Number(e.target.value))}
                  className="px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] text-sm"
                />
                <button
                  onClick={createCustomTable}
                  disabled={creatingCustom}
                  className={`px-3 py-2 rounded-lg text-sm font-semibold ${
                    creatingCustom
                      ? 'bg-[var(--border-color)] text-[var(--text-muted)] cursor-wait'
                      : 'bg-[var(--accent-green)] text-white hover:opacity-90'
                  }`}
                >
                  {creatingCustom ? 'Creando...' : 'Agregar'}
                </button>
              </div>

              {customError && (
                <p className="text-xs text-[var(--accent-red)] mb-3">{customError}</p>
              )}

              <div className="space-y-3">
                {ZONES.map(zone => {
                  const extras = customByZone.get(zone.slug) || [];
                  return (
                    <div key={zone.slug} className="p-3 rounded-lg border border-[var(--border-color)] bg-[var(--bg-secondary)]/40">
                      <p className="text-sm font-semibold text-[var(--text-primary)] mb-2">{zone.name}</p>
                      {extras.length === 0 ? (
                        <p className="text-xs text-[var(--text-muted)]">Sin mesas extra</p>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {extras.map(t => (
                            <div key={`${t.zone_slug}:${t.table_label}`} className="flex items-center gap-2 px-2 py-1 rounded-lg border border-[var(--border-color)]">
                              <span className="text-xs text-[var(--text-secondary)]">{t.table_label} ({t.capacity}p)</span>
                              <button
                                onClick={() => deleteCustomTable(t.zone_slug, t.table_label)}
                                className="text-[10px] text-[var(--accent-red)] hover:underline"
                              >
                                Quitar
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
