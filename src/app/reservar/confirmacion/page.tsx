'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import StepIndicator from '@/components/StepIndicator';
import DisclaimerBanner from '@/components/DisclaimerBanner';
import { PACKAGES, formatPrice } from '@/lib/zones-data';
import { LARGE_GROUP_THRESHOLD, formatTime12 } from '@/lib/types';
import type { ReservationFormData } from '@/lib/types';
import { getWhatsAppReservationLink, getWhatsAppPaymentLink, getWhatsAppSelfConfirmationLink } from '@/lib/whatsapp';

interface TableSelection {
  tables: string[];
  totalCapacity: number;
  zoneSlug: string | null;
  zoneName: string | null;
}

export default function ConfirmacionPage() {
  const router = useRouter();
  const [formData, setFormData] = useState<ReservationFormData | null>(null);
  const [tableSelection, setTableSelection] = useState<TableSelection | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [reservationId, setReservationId] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const savedForm = sessionStorage.getItem('bali_reservation');
    const savedTables = sessionStorage.getItem('bali_selected_tables');

    if (!savedForm || !savedTables) {
      router.push('/reservar');
      return;
    }

    setFormData(JSON.parse(savedForm));
    setTableSelection(JSON.parse(savedTables));
  }, [router]);

  const isLargeGroup = formData ? formData.partySize > LARGE_GROUP_THRESHOLD : false;

  async function handleConfirm() {
    if (!formData || !tableSelection) return;
    setSubmitting(true);
    setError('');

    try {
      const pkg = formData.packageId ? PACKAGES.find(p => p.id === formData.packageId) : null;

      const payload: Record<string, unknown> = {
        reservation_date: formData.date,
        reservation_time: formData.time,
        party_size: formData.partySize,
        first_name: formData.firstName.trim(),
        last_name: formData.lastName.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        special_requests: formData.specialRequests.trim() || null,
        allergies: formData.allergies?.trim() || null,
        package_id: formData.packageId,
        package_name: pkg?.name || null,
        status: 'pending',
      };

      if (!isLargeGroup && tableSelection.tables.length > 0) {
        payload.table_label = tableSelection.tables[0];
        payload.zone_slug = tableSelection.zoneSlug;
        payload.zone_name = tableSelection.zoneName;
        payload.merged_tables = tableSelection.tables.length > 1 ? tableSelection.tables : null;
        payload.total_capacity = tableSelection.totalCapacity;
      }

      const res = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Error al crear la reserva');
      }

      setReservationId(data.id);
      setSuccess(true);
      sessionStorage.removeItem('bali_reservation');
      sessionStorage.removeItem('bali_selected_tables');
      sessionStorage.removeItem('bali_selected_zone');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error inesperado');
    } finally {
      setSubmitting(false);
    }
  }

  if (!formData || !tableSelection) {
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

  const pkg = formData.packageId ? PACKAGES.find(p => p.id === formData.packageId) : null;
  const ownWhatsappLink = getWhatsAppSelfConfirmationLink({
    phone: formData.phone,
    code: reservationId.slice(0, 8).toUpperCase(),
    name: `${formData.firstName} ${formData.lastName}`,
    date: formData.date,
    time: formData.time,
    partySize: formData.partySize,
    tableText: tableSelection.tables.length > 0 ? `Mesa ${tableSelection.tables.join(' + ')}` : undefined,
    packageName: pkg?.name,
  });

  if (success) {
    return (
      <>
        <Header />
        <main className="flex-1 ui-container max-w-2xl py-16 text-center">
          <div className="text-6xl mb-6">🎉</div>
          <h2 className="text-3xl font-bold text-[var(--accent-green)]">Reserva Creada</h2>
          <p className="text-[var(--text-secondary)] mt-4">
            Tu reserva ha sido registrada exitosamente.
          </p>

          <div className="mt-8 ui-alert-success p-6">
            <p className="text-sm text-[var(--text-muted)]">Numero de reserva</p>
            <p className="text-lg font-mono font-bold text-[var(--accent-gold)] mt-1">
              {reservationId.slice(0, 8).toUpperCase()}
            </p>
            <p className="text-xs text-[var(--text-muted)] mt-2">
              Guarda este codigo para consultar o modificar tu reserva
            </p>
          </div>

          <div className="mt-6 ui-card p-4 text-left space-y-2">
            <p className="text-sm"><span className="text-[var(--text-muted)]">Fecha:</span> {formData.date}</p>
            <p className="text-sm"><span className="text-[var(--text-muted)]">Hora:</span> {formatTime12(formData.time)}</p>
            {tableSelection.zoneName && (
              <p className="text-sm"><span className="text-[var(--text-muted)]">Zona:</span> {tableSelection.zoneName}</p>
            )}
            {tableSelection.tables.length > 0 ? (
              <p className="text-sm">
                <span className="text-[var(--text-muted)]">Mesa:</span>{' '}
                {tableSelection.tables.join(' + ')}
              </p>
            ) : (
              <p className="text-sm text-[var(--accent-amber)]">
                Mesa por asignar — el administrador te contactara
              </p>
            )}
            <p className="text-sm"><span className="text-[var(--text-muted)]">Personas:</span> {formData.partySize}</p>
          </div>

          <DisclaimerBanner />

          {pkg && (
            <div className="mt-6 ui-alert-warning">
              <p className="text-sm font-semibold text-[var(--accent-amber)] mb-2">
                Paquete: {pkg.name} — {formatPrice(pkg.price)}
              </p>
              <p className="text-xs text-[var(--text-secondary)] mb-3">
                Para confirmar tu paquete decorativo, realiza el pago y confirma por WhatsApp.
                Sin la confirmacion del pago, el paquete no se activara.
              </p>
              <a
                href={getWhatsAppPaymentLink({
                  code: reservationId.slice(0, 8).toUpperCase(),
                  packageName: pkg.name,
                  packagePrice: formatPrice(pkg.price),
                  name: `${formData.firstName} ${formData.lastName}`,
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#25D366] text-white rounded-xl font-semibold hover:bg-[#20BD5A] transition-all text-sm"
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
                Confirmar Paquete por WhatsApp
              </a>
            </div>
          )}

          <div className="mt-6 flex flex-col gap-3">
            <a
              href={getWhatsAppReservationLink({
                name: `${formData.firstName} ${formData.lastName}`,
                date: formData.date,
                time: formData.time,
                partySize: formData.partySize,
                code: reservationId.slice(0, 8).toUpperCase(),
                packageName: pkg?.name,
              })}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#25D366] text-white rounded-xl font-semibold hover:bg-[#20BD5A] transition-all"
            >
              <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              Confirmar con el restaurante por WhatsApp
            </a>
            {ownWhatsappLink && (
              <a
                href={ownWhatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 border border-[#25D366]/50 text-[#25D366] rounded-xl font-semibold hover:bg-[#25D366]/10 transition-all"
              >
                Enviarme confirmacion a mi WhatsApp
              </a>
            )}
          </div>

          <div className="mt-4 flex gap-3 justify-center flex-wrap">
            <button
              onClick={() => router.push(`/mi-reserva`)}
              className="px-6 py-3 border border-[var(--accent-green)]/30 text-[var(--accent-green)] rounded-xl font-semibold hover:bg-[var(--accent-green)]/5 transition-all"
            >
              Ver mi Reserva
            </button>
            <button
              onClick={() => router.push('/')}
              className="px-8 py-3 bg-[var(--accent-green)] text-white rounded-xl font-bold hover:opacity-90 transition-all"
            >
              Volver al Inicio
            </button>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="flex-1 ui-container max-w-2xl py-6">
        <StepIndicator current={isLargeGroup ? 2 : 4} largeGroup={isLargeGroup} />

        <div className="text-center mb-8">
          <h2 className="ui-title text-2xl">Confirmar Reserva</h2>
          <p className="text-sm text-[var(--text-secondary)] mt-1">Revisa los detalles antes de confirmar</p>
        </div>

        {/* Summary */}
        <div className="space-y-4">
          {/* Datos personales */}
          <div className="ui-card p-4">
            <h3 className="text-sm font-semibold text-[var(--accent-green)] mb-3">Datos Personales</h3>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span className="text-[var(--text-muted)]">Nombre:</span>
                <p>{formData.firstName} {formData.lastName}</p>
              </div>
              <div>
                <span className="text-[var(--text-muted)]">Email:</span>
                <p className="truncate">{formData.email}</p>
              </div>
              <div>
                <span className="text-[var(--text-muted)]">Telefono:</span>
                <p>{formData.phone}</p>
              </div>
            </div>
          </div>

          {/* Reserva */}
          <div className="ui-card p-4">
            <h3 className="text-sm font-semibold text-[var(--accent-green)] mb-3">Detalles de la Reserva</h3>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span className="text-[var(--text-muted)]">Fecha:</span>
                <p>{formData.date}</p>
              </div>
              <div>
                <span className="text-[var(--text-muted)]">Hora:</span>
                <p>{formatTime12(formData.time)}</p>
              </div>
              <div>
                <span className="text-[var(--text-muted)]">Personas:</span>
                <p>{formData.partySize}</p>
              </div>
              {tableSelection.zoneName && (
                <div>
                  <span className="text-[var(--text-muted)]">Zona:</span>
                  <p>{tableSelection.zoneName}</p>
                </div>
              )}
              <div className="col-span-2">
                <span className="text-[var(--text-muted)]">Mesa:</span>
                {tableSelection.tables.length > 0 ? (
                  <p className="text-[var(--accent-green)] font-semibold">
                    {tableSelection.tables.length === 1
                      ? `Mesa ${tableSelection.tables[0]}`
                      : `Mesas ${tableSelection.tables.join(' + ')} (pegadas)`
                    }
                    {' '}— Capacidad: {tableSelection.totalCapacity} personas
                  </p>
                ) : (
                  <p className="text-[var(--accent-amber)] font-semibold">
                    El administrador asignara la mejor ubicacion para tu grupo
                  </p>
                )}
              </div>
            </div>
            {formData.specialRequests && (
              <div className="mt-3 pt-3 border-t border-[var(--border-color)]">
                <span className="text-[var(--text-muted)] text-sm">Especificaciones:</span>
                <p className="text-sm mt-1">{formData.specialRequests}</p>
              </div>
            )}
          </div>

          {/* Paquete */}
          {pkg && (
            <div className="ui-alert-warning">
              <h3 className="text-sm font-semibold text-[var(--accent-amber)] mb-2">Paquete Seleccionado</h3>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold">{pkg.name}</p>
                  <p className="text-xs text-[var(--text-secondary)]">{pkg.includes}</p>
                </div>
                <p className="text-[var(--accent-gold)] font-bold">{formatPrice(pkg.price)}</p>
              </div>
            </div>
          )}

          {/* Disclaimer */}
          <DisclaimerBanner />

          {error && (
            <div className="ui-alert-danger p-3">
              <p className="text-sm text-[var(--accent-red)]">{error}</p>
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={() => router.back()}
              className="flex-1 py-4 rounded-xl border border-[var(--border-color)] text-[var(--text-secondary)] font-semibold hover:bg-[var(--surface-soft)] transition-all"
            >
              Volver
            </button>
            <button
              onClick={handleConfirm}
              disabled={submitting}
              className={`flex-[2] py-4 rounded-xl font-bold text-lg transition-all ${
                submitting
                  ? 'bg-[var(--border-color)] text-[var(--text-muted)] cursor-wait'
                  : 'bg-[var(--accent-green)] text-white hover:opacity-90'
              }`}
            >
              {submitting ? 'Procesando...' : 'Confirmar Reserva'}
            </button>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
