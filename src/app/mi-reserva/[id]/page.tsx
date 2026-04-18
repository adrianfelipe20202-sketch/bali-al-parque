'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { TIME_SLOTS } from '@/lib/types';
import type { DBReservation } from '@/lib/types';
import { PACKAGES, formatPrice } from '@/lib/zones-data';

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  pending: { label: 'Pendiente', color: 'var(--accent-amber)' },
  confirmed: { label: 'Confirmada', color: 'var(--accent-green)' },
  cancelled: { label: 'Cancelada', color: 'var(--accent-red)' },
  completed: { label: 'Completada', color: '#8b5cf6' },
  no_show: { label: 'No asistio', color: '#6b7280' },
};

export default function MiReservaDetallePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [reservation, setReservation] = useState<DBReservation | null>(null);
  const [doc, setDoc] = useState('');
  const [editing, setEditing] = useState(false);
  const [editTime, setEditTime] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editPartySize, setEditPartySize] = useState(0);
  const [editRequests, setEditRequests] = useState('');
  const [saving, setSaving] = useState(false);
  const [cancelConfirm, setCancelConfirm] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const saved = sessionStorage.getItem('bali_my_reservation');
    const savedDoc = sessionStorage.getItem('bali_my_doc');
    if (!saved || !savedDoc) {
      router.push('/mi-reserva');
      return;
    }
    const r = JSON.parse(saved) as DBReservation;
    if (r.id !== id) {
      router.push('/mi-reserva');
      return;
    }
    setReservation(r);
    setDoc(savedDoc);
    setEditTime(r.reservation_time);
    setEditDate(r.reservation_date);
    setEditPartySize(r.party_size);
    setEditRequests(r.special_requests || '');
  }, [id, router]);

  async function handleSave() {
    if (!reservation) return;
    setSaving(true);
    setError('');
    setMessage('');

    try {
      const res = await fetch(`/api/reservations/${reservation.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          document_number: doc,
          reservation_time: editTime,
          reservation_date: editDate,
          party_size: editPartySize,
          special_requests: editRequests.trim() || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setReservation(data);
      sessionStorage.setItem('bali_my_reservation', JSON.stringify(data));
      setEditing(false);
      setMessage('Reserva actualizada exitosamente');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al actualizar');
    } finally {
      setSaving(false);
    }
  }

  async function handleCancel() {
    if (!reservation) return;
    setSaving(true);
    setError('');

    try {
      const res = await fetch(`/api/reservations/${reservation.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          document_number: doc,
          status: 'cancelled',
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setReservation(data);
      sessionStorage.setItem('bali_my_reservation', JSON.stringify(data));
      setCancelConfirm(false);
      setMessage('Reserva cancelada. El restaurante ha sido notificado.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cancelar');
    } finally {
      setSaving(false);
    }
  }

  if (!reservation) {
    return (
      <>
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <p className="text-[var(--text-muted)]">Cargando...</p>
        </main>
        <Footer />
      </>
    );
  }

  const st = STATUS_LABELS[reservation.status] || STATUS_LABELS.pending;
  const canModify = reservation.status === 'pending' || reservation.status === 'confirmed';
  const pkg = reservation.package_id ? PACKAGES.find(p => p.id === reservation.package_id) : null;

  const today = new Date();
  const maxDate = new Date(today);
  maxDate.setDate(maxDate.getDate() + 30);

  return (
    <>
      <Header />
      <main className="flex-1 max-w-2xl mx-auto px-4 py-6 w-full">
        <button
          onClick={() => router.push('/mi-reserva')}
          className="text-sm text-[var(--text-muted)] hover:text-[var(--accent-gold)] mb-4 transition-colors"
        >
          &larr; Buscar otra reserva
        </button>

        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">Mi Reserva</h2>
          <p className="font-mono text-[var(--accent-gold)] text-lg mt-1">
            #{reservation.id.slice(0, 8).toUpperCase()}
          </p>
          <span
            className="inline-block mt-2 text-xs px-3 py-1 rounded-full font-medium"
            style={{ color: st.color, backgroundColor: `${st.color}15` }}
          >
            {st.label}
          </span>
        </div>

        {message && (
          <div className="mb-4 p-3 rounded-lg border border-[var(--accent-green)]/30 bg-[var(--accent-green)]/5">
            <p className="text-sm text-[var(--accent-green)]">{message}</p>
          </div>
        )}
        {error && (
          <div className="mb-4 p-3 rounded-lg border border-[var(--accent-red)]/30 bg-[var(--accent-red)]/5">
            <p className="text-sm text-[var(--accent-red)]">{error}</p>
          </div>
        )}

        <div className="space-y-4">
          {/* Datos personales */}
          <div className="p-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)]">
            <h3 className="text-sm font-semibold text-[var(--accent-gold)] mb-3">Datos Personales</h3>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span className="text-[var(--text-muted)]">Nombre:</span>
                <p>{reservation.first_name} {reservation.last_name}</p>
              </div>
              <div>
                <span className="text-[var(--text-muted)]">Documento:</span>
                <p>{reservation.document_number}</p>
              </div>
              <div>
                <span className="text-[var(--text-muted)]">Email:</span>
                <p className="truncate">{reservation.email}</p>
              </div>
              <div>
                <span className="text-[var(--text-muted)]">Telefono:</span>
                <p>{reservation.phone}</p>
              </div>
            </div>
          </div>

          {/* Detalles de la reserva */}
          <div className="p-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)]">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-[var(--accent-gold)]">Detalles de la Reserva</h3>
              {canModify && !editing && (
                <button
                  onClick={() => setEditing(true)}
                  className="text-xs px-3 py-1 rounded-lg border border-[var(--accent-gold)]/30 text-[var(--accent-gold)] hover:bg-[var(--accent-gold)]/10 transition-colors"
                >
                  Editar
                </button>
              )}
            </div>

            {editing ? (
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs text-[var(--text-muted)] mb-1">Fecha</label>
                    <input
                      type="date"
                      value={editDate}
                      min={today.toISOString().split('T')[0]}
                      max={maxDate.toISOString().split('T')[0]}
                      onChange={e => setEditDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] text-sm focus:outline-none focus:border-[var(--accent-gold)]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[var(--text-muted)] mb-1">Hora</label>
                    <select
                      value={editTime}
                      onChange={e => setEditTime(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] text-sm focus:outline-none focus:border-[var(--accent-gold)]"
                    >
                      {TIME_SLOTS.map(t => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-[var(--text-muted)] mb-1">Personas</label>
                    <input
                      type="number"
                      min={1}
                      max={50}
                      value={editPartySize}
                      onChange={e => setEditPartySize(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] text-sm focus:outline-none focus:border-[var(--accent-gold)]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-[var(--text-muted)] mb-1">Notas especiales</label>
                  <textarea
                    value={editRequests}
                    onChange={e => setEditRequests(e.target.value)}
                    rows={2}
                    className="w-full px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] text-sm focus:outline-none focus:border-[var(--accent-gold)] resize-none"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setEditing(false);
                      setEditTime(reservation.reservation_time);
                      setEditDate(reservation.reservation_date);
                      setEditPartySize(reservation.party_size);
                      setEditRequests(reservation.special_requests || '');
                    }}
                    className="flex-1 py-2 rounded-lg border border-[var(--border-color)] text-[var(--text-secondary)] text-sm"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex-[2] py-2 rounded-lg bg-[var(--accent-gold)] text-[var(--bg-primary)] font-semibold text-sm disabled:opacity-50"
                  >
                    {saving ? 'Guardando...' : 'Guardar Cambios'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="text-[var(--text-muted)]">Fecha:</span>
                  <p>{reservation.reservation_date}</p>
                </div>
                <div>
                  <span className="text-[var(--text-muted)]">Hora:</span>
                  <p>{reservation.reservation_time}</p>
                </div>
                <div>
                  <span className="text-[var(--text-muted)]">Personas:</span>
                  <p>{reservation.party_size}</p>
                </div>
                <div>
                  <span className="text-[var(--text-muted)]">Zona:</span>
                  <p>{reservation.zone_name || 'Por asignar'}</p>
                </div>
                <div className="col-span-2">
                  <span className="text-[var(--text-muted)]">Mesa:</span>
                  <p className="text-[var(--accent-gold)] font-semibold">
                    {reservation.table_label
                      ? reservation.merged_tables
                        ? `Mesas ${reservation.merged_tables.join(' + ')} (pegadas)`
                        : `Mesa ${reservation.table_label}`
                      : 'Por asignar por el administrador'
                    }
                  </p>
                </div>
                {reservation.special_requests && (
                  <div className="col-span-2">
                    <span className="text-[var(--text-muted)]">Notas:</span>
                    <p>{reservation.special_requests}</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Paquete */}
          {pkg && (
            <div className="p-4 rounded-xl border border-[var(--accent-gold)]/30 bg-[var(--accent-gold)]/5">
              <h3 className="text-sm font-semibold text-[var(--accent-gold)] mb-2">Paquete</h3>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold">{pkg.name}</p>
                  <p className="text-xs text-[var(--text-secondary)]">{pkg.includes}</p>
                </div>
                <p className="text-[var(--accent-gold)] font-bold">{formatPrice(pkg.price)}</p>
              </div>
            </div>
          )}

          {/* Cancelar */}
          {canModify && (
            <div className="pt-4">
              {cancelConfirm ? (
                <div className="p-4 rounded-xl border border-[var(--accent-red)]/30 bg-[var(--accent-red)]/5">
                  <p className="text-sm text-[var(--accent-red)] font-semibold mb-2">
                    Estas seguro que deseas cancelar tu reserva?
                  </p>
                  <p className="text-xs text-[var(--text-secondary)] mb-4">
                    Esta accion no se puede deshacer. El restaurante sera notificado de la cancelacion.
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setCancelConfirm(false)}
                      className="flex-1 py-2 rounded-lg border border-[var(--border-color)] text-[var(--text-secondary)] text-sm"
                    >
                      No, mantener
                    </button>
                    <button
                      onClick={handleCancel}
                      disabled={saving}
                      className="flex-1 py-2 rounded-lg bg-[var(--accent-red)] text-white font-semibold text-sm disabled:opacity-50"
                    >
                      {saving ? 'Cancelando...' : 'Si, cancelar reserva'}
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setCancelConfirm(true)}
                  className="w-full py-3 rounded-xl border border-[var(--accent-red)]/30 text-[var(--accent-red)] text-sm font-medium hover:bg-[var(--accent-red)]/5 transition-colors"
                >
                  Cancelar Reserva
                </button>
              )}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
