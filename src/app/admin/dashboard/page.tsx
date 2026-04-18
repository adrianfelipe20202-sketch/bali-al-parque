'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import type { DBReservation, DBCustomer } from '@/lib/types';
import TableAssigner from '@/components/TableAssigner';

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  pending: { label: 'Pendiente', color: 'var(--accent-amber)' },
  confirmed: { label: 'Confirmada', color: 'var(--accent-green)' },
  cancelled: { label: 'Cancelada', color: 'var(--accent-red)' },
  completed: { label: 'Completada', color: '#8b5cf6' },
  no_show: { label: 'No llego', color: '#6b7280' },
};

export default function DashboardPage() {
  const router = useRouter();
  const [token, setToken] = useState('');
  const [reservations, setReservations] = useState<DBReservation[]>([]);
  const [customers, setCustomers] = useState<DBCustomer[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [assigningReservation, setAssigningReservation] = useState<DBReservation | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const fetchReservations = useCallback(async (t: string, date: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/reservations?date=${date}`, {
        headers: { Authorization: `Bearer ${t}` },
      });
      if (res.status === 401) {
        sessionStorage.removeItem('bali_admin_token');
        router.push('/admin');
        return;
      }
      const data = await res.json();
      setReservations(data);
    } catch {
      // Error loading
    }
    setLoading(false);
  }, [router]);

  const fetchCustomers = useCallback(async (t: string) => {
    try {
      const res = await fetch('/api/customers', {
        headers: { Authorization: `Bearer ${t}` },
      });
      if (res.ok) {
        const data = await res.json();
        setCustomers(data);
      }
    } catch {
      // Error loading customers
    }
  }, []);

  useEffect(() => {
    const t = sessionStorage.getItem('bali_admin_token');
    if (!t) {
      router.push('/admin');
      return;
    }
    setToken(t);
    fetchReservations(t, selectedDate);
    fetchCustomers(t);
  }, [router, selectedDate, fetchReservations, fetchCustomers]);

  function getCustomerVisits(docNumber: string): number {
    const c = customers.find(cu => cu.document_number === docNumber);
    return c?.visit_count || 0;
  }

  async function updateStatus(id: string, status: string) {
    setUpdatingId(id);
    try {
      await fetch(`/api/reservations/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status, cancelled_by: status === 'cancelled' ? 'admin' : undefined }),
      });
      setReservations(prev =>
        prev.map(r => (r.id === id ? { ...r, status: status as DBReservation['status'] } : r))
      );
    } catch {
      // Error updating
    }
    setUpdatingId(null);
  }

  async function handleAssignTable(reservationId: string, zoneSlug: string, zoneName: string, tableLabel: string, mergedTables: string[] | null, totalCapacity: number) {
    setUpdatingId(reservationId);
    try {
      const res = await fetch(`/api/reservations/${reservationId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          zone_slug: zoneSlug,
          zone_name: zoneName,
          table_label: tableLabel,
          merged_tables: mergedTables,
          total_capacity: totalCapacity,
          assigned_by_admin: true,
        }),
      });
      if (res.ok) {
        const updated = await res.json();
        setReservations(prev => prev.map(r => r.id === reservationId ? updated : r));
      }
    } catch {
      // Error
    }
    setUpdatingId(null);
    setAssigningReservation(null);
  }

  async function exportExcel() {
    const res = await fetch(`/api/admin/export?date=${selectedDate}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reservas-bali-${selectedDate}.xlsx`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const activeReservations = reservations.filter(r => r.status !== 'cancelled');
  const totalPeople = activeReservations.reduce((s, r) => s + r.party_size, 0);
  const clientCancellations = reservations.filter(r => r.status === 'cancelled' && r.cancelled_by === 'client');
  const clientModified = reservations.filter(r => r.modified_by_client && r.status !== 'cancelled');
  const unassigned = reservations.filter(r => !r.table_label && r.status !== 'cancelled');

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      {/* Top bar */}
      <div className="border-b border-[var(--border-color)] bg-[var(--bg-secondary)]">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-xl">🌴</span>
            <div>
              <h1 className="text-sm font-bold text-[var(--accent-gold)] tracking-wider">BALI AL PARQUE</h1>
              <p className="text-[10px] text-[var(--text-muted)]">Panel Admin</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push('/admin/mapa')}
              className="text-xs px-3 py-1.5 border border-[var(--border-color)] rounded-lg text-[var(--text-secondary)] hover:border-[var(--accent-gold)] transition-colors"
            >
              Mapa
            </button>
            <button
              onClick={() => router.push('/admin/clientes')}
              className="text-xs px-3 py-1.5 border border-[var(--border-color)] rounded-lg text-[var(--text-secondary)] hover:border-[var(--accent-gold)] transition-colors"
            >
              Clientes
            </button>
            <button
              onClick={() => { sessionStorage.removeItem('bali_admin_token'); router.push('/admin'); }}
              className="text-xs text-[var(--text-muted)] hover:text-[var(--accent-red)]"
            >
              Salir
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Controls */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-4">
            <input
              type="date"
              value={selectedDate}
              onChange={e => setSelectedDate(e.target.value)}
              className="px-3 py-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-primary)] text-sm focus:outline-none focus:border-[var(--accent-gold)]"
            />
            <button
              onClick={() => setSelectedDate(new Date().toISOString().split('T')[0])}
              className="text-xs px-3 py-2 border border-[var(--border-color)] rounded-lg text-[var(--text-secondary)] hover:border-[var(--accent-gold)]"
            >
              Hoy
            </button>
          </div>
          <button
            onClick={exportExcel}
            className="px-4 py-2 bg-[var(--accent-green)] text-white rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity"
          >
            Exportar Excel
          </button>
        </div>

        {/* Notifications */}
        {clientCancellations.length > 0 && (
          <div className="mb-6 p-4 rounded-xl border border-[var(--accent-red)]/30 bg-[var(--accent-red)]/5">
            <h3 className="text-sm font-semibold text-[var(--accent-red)] mb-2">
              Cancelaciones por cliente ({clientCancellations.length})
            </h3>
            <div className="space-y-1">
              {clientCancellations.map(r => (
                <p key={r.id} className="text-xs text-[var(--text-secondary)]">
                  <span className="text-[var(--accent-red)] font-mono">{r.reservation_time}</span>
                  {' — '}{r.first_name} {r.last_name} ({r.party_size} pers.)
                  {r.phone && <span className="text-[var(--text-muted)]"> Tel: {r.phone}</span>}
                </p>
              ))}
            </div>
          </div>
        )}

        {/* Client modifications */}
        {clientModified.length > 0 && (
          <div className="mb-6 p-4 rounded-xl border border-orange-500/30 bg-orange-500/5">
            <h3 className="text-sm font-semibold text-orange-400 mb-2">
              Modificadas por cliente ({clientModified.length})
            </h3>
            <div className="space-y-1">
              {clientModified.map(r => (
                <p key={r.id} className="text-xs text-[var(--text-secondary)]">
                  <span className="text-orange-400 font-mono">{r.reservation_time}</span>
                  {' — '}{r.first_name} {r.last_name} ({r.party_size} pers.)
                  {r.zone_name && <span className="text-[var(--text-muted)]"> | {r.zone_name}</span>}
                  {r.table_label && <span className="text-[var(--text-muted)]"> Mesa {r.merged_tables ? r.merged_tables.join('+') : r.table_label}</span>}
                </p>
              ))}
            </div>
          </div>
        )}

        {/* Unassigned reservations */}
        {unassigned.length > 0 && (
          <div className="mb-6 p-4 rounded-xl border border-[var(--accent-amber)]/30 bg-[var(--accent-amber)]/5">
            <h3 className="text-sm font-semibold text-[var(--accent-amber)] mb-2">
              Reservas sin mesa asignada ({unassigned.length})
            </h3>
            <div className="space-y-2">
              {unassigned.map(r => (
                <div key={r.id} className="flex items-center justify-between gap-2 flex-wrap">
                  <p className="text-xs text-[var(--text-secondary)]">
                    <span className="text-[var(--accent-amber)] font-mono">{r.reservation_time}</span>
                    {' — '}{r.first_name} {r.last_name} ({r.party_size} pers.)
                  </p>
                  <button
                    onClick={() => setAssigningReservation(r)}
                    className="text-[10px] px-3 py-1 rounded bg-[var(--accent-gold)]/10 text-[var(--accent-gold)] hover:bg-[var(--accent-gold)]/20 font-semibold"
                  >
                    Asignar Mesa
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <div className="p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)]">
            <p className="text-2xl font-bold text-[var(--accent-gold)]">{reservations.length}</p>
            <p className="text-xs text-[var(--text-muted)]">Total reservas</p>
          </div>
          <div className="p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)]">
            <p className="text-2xl font-bold text-[var(--accent-green)]">{activeReservations.length}</p>
            <p className="text-xs text-[var(--text-muted)]">Activas</p>
          </div>
          <div className="p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)]">
            <p className="text-2xl font-bold text-[var(--text-primary)]">{totalPeople}</p>
            <p className="text-xs text-[var(--text-muted)]">Total personas</p>
          </div>
          <div className="p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)]">
            <p className="text-2xl font-bold text-[var(--text-primary)]">
              {reservations.filter(r => r.package_name).length}
            </p>
            <p className="text-xs text-[var(--text-muted)]">Con paquete</p>
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin text-4xl mb-4">🌴</div>
            <p className="text-[var(--text-muted)]">Cargando reservas...</p>
          </div>
        ) : reservations.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-4xl mb-4">📋</p>
            <p className="text-[var(--text-muted)]">No hay reservas para esta fecha</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--border-color)]">
                  <th className="text-left py-3 px-3 text-[var(--text-muted)] font-medium">Hora</th>
                  <th className="text-left py-3 px-3 text-[var(--text-muted)] font-medium">Nombre</th>
                  <th className="text-left py-3 px-3 text-[var(--text-muted)] font-medium">Pers.</th>
                  <th className="text-left py-3 px-3 text-[var(--text-muted)] font-medium">Zona</th>
                  <th className="text-left py-3 px-3 text-[var(--text-muted)] font-medium">Mesa</th>
                  <th className="text-left py-3 px-3 text-[var(--text-muted)] font-medium">Telefono</th>
                  <th className="text-left py-3 px-3 text-[var(--text-muted)] font-medium">Paquete</th>
                  <th className="text-left py-3 px-3 text-[var(--text-muted)] font-medium">Estado</th>
                  <th className="text-left py-3 px-3 text-[var(--text-muted)] font-medium">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {reservations.map(r => {
                  const st = STATUS_LABELS[r.status] || STATUS_LABELS.pending;
                  const visits = getCustomerVisits(r.document_number);
                  const isRecurring = visits > 1;
                  const isExpanded = expandedId === r.id;
                  return (
                    <React.Fragment key={r.id}>
                    <tr
                      className={`border-b ${r.special_requests ? 'border-b-0' : ''} border-[var(--border-color)]/50 hover:bg-[var(--bg-card)]/50 cursor-pointer ${
                        r.cancelled_by === 'client' && r.status === 'cancelled' ? 'bg-[var(--accent-red)]/5'
                        : r.modified_by_client && r.status !== 'cancelled' ? 'bg-orange-500/5'
                        : ''
                      }`}
                      onClick={() => setExpandedId(isExpanded ? null : r.id)}
                    >
                      <td className="py-3 px-3 font-mono text-[var(--accent-gold)]">{r.reservation_time}</td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1.5">
                          <div>
                            <p>{r.first_name} {r.last_name}</p>
                            <p className="text-xs text-[var(--text-muted)]">{r.document_number}</p>
                          </div>
                          {isRecurring && (
                            <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-[var(--accent-gold)]/10 text-[var(--accent-gold)] font-semibold shrink-0" title={`${visits} visitas`}>
                              {visits}x
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-3">{r.party_size}</td>
                      <td className="py-3 px-3 text-[var(--text-secondary)]">{r.zone_name || <span className="text-[var(--accent-amber)]">Sin asignar</span>}</td>
                      <td className="py-3 px-3 font-semibold">
                        {r.table_label ? (
                          <span>
                            {r.merged_tables ? r.merged_tables.join('+') : r.table_label}
                            {r.assigned_by_admin && <span className="text-[9px] text-[var(--accent-gold)] ml-1">ADM</span>}
                          </span>
                        ) : (
                          <button
                            onClick={e => { e.stopPropagation(); setAssigningReservation(r); }}
                            className="text-[10px] px-2 py-1 rounded bg-[var(--accent-amber)]/10 text-[var(--accent-amber)] hover:bg-[var(--accent-amber)]/20"
                          >
                            Asignar
                          </button>
                        )}
                      </td>
                      <td className="py-3 px-3 text-[var(--text-secondary)]">{r.phone}</td>
                      <td className="py-3 px-3 text-xs">{r.package_name || '-'}</td>
                      <td className="py-3 px-3">
                        <span
                          className="text-xs px-2 py-1 rounded-full font-medium"
                          style={{ color: st.color, backgroundColor: `${st.color}15` }}
                        >
                          {st.label}
                          {r.cancelled_by === 'client' && r.status === 'cancelled' && ' (cliente)'}
                        </span>
                        {r.modified_by_client && r.status !== 'cancelled' && (
                          <span className="ml-1 text-[9px] px-1.5 py-0.5 rounded-full bg-orange-500/10 text-orange-400 font-medium">
                            Editada
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3" onClick={e => e.stopPropagation()}>
                        {updatingId === r.id ? (
                          <span className="text-xs text-[var(--text-muted)]">...</span>
                        ) : (
                          <div className="flex gap-1 flex-wrap">
                            {r.status === 'pending' && (
                              <button
                                onClick={() => updateStatus(r.id, 'confirmed')}
                                className="text-[10px] px-2 py-1 rounded bg-[var(--accent-green)]/10 text-[var(--accent-green)] hover:bg-[var(--accent-green)]/20"
                              >
                                Confirmar
                              </button>
                            )}
                            {(r.status === 'pending' || r.status === 'confirmed') && (
                              <>
                                <button
                                  onClick={() => updateStatus(r.id, 'completed')}
                                  className="text-[10px] px-2 py-1 rounded bg-purple-500/10 text-purple-400 hover:bg-purple-500/20"
                                >
                                  Completar
                                </button>
                                <button
                                  onClick={() => updateStatus(r.id, 'no_show')}
                                  className="text-[10px] px-2 py-1 rounded bg-gray-500/10 text-gray-400 hover:bg-gray-500/20"
                                >
                                  No llego
                                </button>
                                <button
                                  onClick={() => updateStatus(r.id, 'cancelled')}
                                  className="text-[10px] px-2 py-1 rounded bg-[var(--accent-red)]/10 text-[var(--accent-red)] hover:bg-[var(--accent-red)]/20"
                                >
                                  Cancelar
                                </button>
                              </>
                            )}
                            {r.table_label && (r.status === 'pending' || r.status === 'confirmed') && (
                              <button
                                onClick={() => setAssigningReservation(r)}
                                className="text-[10px] px-2 py-1 rounded bg-[var(--accent-gold)]/10 text-[var(--accent-gold)] hover:bg-[var(--accent-gold)]/20"
                              >
                                Reasignar
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                    {r.special_requests && (
                      <tr className="border-b border-[var(--border-color)]/50">
                        <td colSpan={9} className="px-3 pb-2 pt-0">
                          <div className="flex items-center gap-2 ml-1">
                            <span className="text-[10px] text-[var(--accent-amber)]">Nota:</span>
                            <span className="text-[11px] text-[var(--text-secondary)] italic">{r.special_requests}</span>
                          </div>
                        </td>
                      </tr>
                    )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Expanded reservation detail */}
        {expandedId && (() => {
          const r = reservations.find(res => res.id === expandedId);
          if (!r) return null;
          const visits = getCustomerVisits(r.document_number);
          return (
            <div className="mt-4 p-4 rounded-xl border border-[var(--accent-gold)]/20 bg-[var(--bg-card)]">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-[var(--accent-gold)]">Detalle Reserva</h3>
                <button onClick={() => setExpandedId(null)} className="text-xs text-[var(--text-muted)] hover:text-[var(--accent-red)]">Cerrar</button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
                <div>
                  <span className="text-[var(--text-muted)]">ID:</span>
                  <p className="font-mono text-xs">{r.id.slice(0, 8).toUpperCase()}</p>
                </div>
                <div>
                  <span className="text-[var(--text-muted)]">Email:</span>
                  <p className="truncate">{r.email}</p>
                </div>
                <div>
                  <span className="text-[var(--text-muted)]">Documento:</span>
                  <p>{r.document_number}</p>
                </div>
                <div>
                  <span className="text-[var(--text-muted)]">Visitas:</span>
                  <p className={visits > 1 ? 'text-[var(--accent-gold)] font-semibold' : ''}>
                    {visits > 1 ? `Cliente recurrente (${visits} visitas)` : 'Primera visita'}
                  </p>
                </div>
                {r.special_requests && (
                  <div className="col-span-2">
                    <span className="text-[var(--text-muted)]">Notas:</span>
                    <p>{r.special_requests}</p>
                  </div>
                )}
                <div>
                  <span className="text-[var(--text-muted)]">Creada:</span>
                  <p className="text-xs">{new Date(r.created_at).toLocaleString('es-CO')}</p>
                </div>
              </div>
            </div>
          );
        })()}

      </div>

      {/* Table Assigner Modal */}
      {assigningReservation && (
        <TableAssigner
          reservation={assigningReservation}
          existingReservations={reservations}
          onAssign={(zoneSlug, zoneName, tableLabel, mergedTables, totalCapacity) =>
            handleAssignTable(assigningReservation.id, zoneSlug, zoneName, tableLabel, mergedTables, totalCapacity)
          }
          onClose={() => setAssigningReservation(null)}
        />
      )}
    </div>
  );
}
