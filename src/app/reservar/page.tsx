'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import StepIndicator from '@/components/StepIndicator';
import PackageCard from '@/components/PackageCard';
import { PACKAGES } from '@/lib/zones-data';
import { TIME_SLOTS, LARGE_GROUP_THRESHOLD } from '@/lib/types';

export default function ReservarPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    documentNumber: '',
    partySize: 2,
    date: '',
    time: '',
    specialRequests: '',
    packageId: null as number | null,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const today = new Date();
  const maxDate = new Date(today);
  maxDate.setDate(maxDate.getDate() + 30);
  const todayStr = today.toISOString().split('T')[0];
  const maxStr = maxDate.toISOString().split('T')[0];
  const isLargeGroup = form.partySize > LARGE_GROUP_THRESHOLD;

  function validate(): boolean {
    const e: Record<string, string> = {};
    if (!form.firstName.trim()) e.firstName = 'Requerido';
    if (!form.lastName.trim()) e.lastName = 'Requerido';
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Email invalido';
    if (!form.phone.trim() || form.phone.replace(/\D/g, '').length < 7) e.phone = 'Telefono invalido';
    if (!form.documentNumber.trim()) e.documentNumber = 'Requerido';
    if (!form.date) e.date = 'Selecciona una fecha';
    if (!form.time) e.time = 'Selecciona una hora';
    if (form.partySize < 1 || form.partySize > 35) e.partySize = 'Entre 1 y 35 personas';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    if (!validate()) return;
    sessionStorage.setItem('bali_reservation', JSON.stringify(form));

    if (isLargeGroup) {
      sessionStorage.setItem('bali_selected_tables', JSON.stringify({
        tables: [],
        totalCapacity: 0,
        zoneSlug: null,
        zoneName: null,
      }));
      router.push('/reservar/confirmacion');
    } else {
      router.push('/reservar/zona');
    }
  }

  function update(field: string, value: string | number | null) {
    setForm(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => { const n = { ...prev }; delete n[field]; return n; });
  }

  return (
    <>
      <Header />
      <main className="flex-1 max-w-3xl mx-auto px-4 py-6 w-full">
        <StepIndicator current={1} />

        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">Datos de la Reserva</h2>
          <p className="text-sm text-[var(--text-secondary)] mt-1">Completa tus datos para continuar</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Nombre y Apellido */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-[var(--text-secondary)] mb-1">Nombre *</label>
              <input
                type="text"
                value={form.firstName}
                onChange={e => update('firstName', e.target.value)}
                className={`w-full px-4 py-3 rounded-lg bg-[var(--bg-card)] border text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-gold)] transition-colors ${
                  errors.firstName ? 'border-[var(--accent-red)]' : 'border-[var(--border-color)]'
                }`}
                placeholder="Tu nombre"
              />
              {errors.firstName && <p className="text-xs text-[var(--accent-red)] mt-1">{errors.firstName}</p>}
            </div>
            <div>
              <label className="block text-sm text-[var(--text-secondary)] mb-1">Apellido *</label>
              <input
                type="text"
                value={form.lastName}
                onChange={e => update('lastName', e.target.value)}
                className={`w-full px-4 py-3 rounded-lg bg-[var(--bg-card)] border text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-gold)] transition-colors ${
                  errors.lastName ? 'border-[var(--accent-red)]' : 'border-[var(--border-color)]'
                }`}
                placeholder="Tu apellido"
              />
              {errors.lastName && <p className="text-xs text-[var(--accent-red)] mt-1">{errors.lastName}</p>}
            </div>
          </div>

          {/* Email y Telefono */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-[var(--text-secondary)] mb-1">Correo electronico *</label>
              <input
                type="email"
                value={form.email}
                onChange={e => update('email', e.target.value)}
                className={`w-full px-4 py-3 rounded-lg bg-[var(--bg-card)] border text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-gold)] transition-colors ${
                  errors.email ? 'border-[var(--accent-red)]' : 'border-[var(--border-color)]'
                }`}
                placeholder="correo@ejemplo.com"
              />
              {errors.email && <p className="text-xs text-[var(--accent-red)] mt-1">{errors.email}</p>}
            </div>
            <div>
              <label className="block text-sm text-[var(--text-secondary)] mb-1">Telefono *</label>
              <input
                type="tel"
                value={form.phone}
                onChange={e => update('phone', e.target.value)}
                className={`w-full px-4 py-3 rounded-lg bg-[var(--bg-card)] border text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-gold)] transition-colors ${
                  errors.phone ? 'border-[var(--accent-red)]' : 'border-[var(--border-color)]'
                }`}
                placeholder="300 123 4567"
              />
              {errors.phone && <p className="text-xs text-[var(--accent-red)] mt-1">{errors.phone}</p>}
            </div>
          </div>

          {/* Documento */}
          <div>
            <label className="block text-sm text-[var(--text-secondary)] mb-1">Numero de documento *</label>
            <input
              type="text"
              value={form.documentNumber}
              onChange={e => update('documentNumber', e.target.value)}
              className={`w-full px-4 py-3 rounded-lg bg-[var(--bg-card)] border text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-gold)] transition-colors ${
                errors.documentNumber ? 'border-[var(--accent-red)]' : 'border-[var(--border-color)]'
              }`}
              placeholder="Cedula o documento de identidad"
            />
            {errors.documentNumber && <p className="text-xs text-[var(--accent-red)] mt-1">{errors.documentNumber}</p>}
          </div>

          {/* Personas, Fecha, Hora */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm text-[var(--text-secondary)] mb-1">Personas *</label>
              <select
                value={form.partySize}
                onChange={e => update('partySize', parseInt(e.target.value))}
                className="w-full px-4 py-3 rounded-lg bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-gold)] transition-colors"
              >
                {Array.from({ length: 35 }, (_, i) => i + 1).map(n => (
                  <option key={n} value={n}>{n} {n === 1 ? 'persona' : 'personas'}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm text-[var(--text-secondary)] mb-1">Fecha *</label>
              <input
                type="date"
                value={form.date}
                min={todayStr}
                max={maxStr}
                onChange={e => update('date', e.target.value)}
                className={`w-full px-4 py-3 rounded-lg bg-[var(--bg-card)] border text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-gold)] transition-colors ${
                  errors.date ? 'border-[var(--accent-red)]' : 'border-[var(--border-color)]'
                }`}
              />
              {errors.date && <p className="text-xs text-[var(--accent-red)] mt-1">{errors.date}</p>}
            </div>
            <div>
              <label className="block text-sm text-[var(--text-secondary)] mb-1">Hora *</label>
              <select
                value={form.time}
                onChange={e => update('time', e.target.value)}
                className={`w-full px-4 py-3 rounded-lg bg-[var(--bg-card)] border text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-gold)] transition-colors ${
                  errors.time ? 'border-[var(--accent-red)]' : 'border-[var(--border-color)]'
                }`}
              >
                <option value="">Seleccionar...</option>
                {TIME_SLOTS.map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
              {errors.time && <p className="text-xs text-[var(--accent-red)] mt-1">{errors.time}</p>}
            </div>
          </div>

          {/* Especificaciones */}
          <div>
            <label className="block text-sm text-[var(--text-secondary)] mb-1">Motivo o especificaciones (opcional)</label>
            <textarea
              value={form.specialRequests}
              onChange={e => update('specialRequests', e.target.value)}
              rows={3}
              className="w-full px-4 py-3 rounded-lg bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-gold)] transition-colors resize-none"
              placeholder="Ej: Cumpleanos, aniversario, reunion corporativa..."
            />
          </div>

          {/* Paquetes */}
          <div>
            <label className="block text-sm text-[var(--text-secondary)] mb-2">
              Paquete de celebracion (opcional)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PACKAGES.map(pkg => (
                <PackageCard
                  key={pkg.id}
                  {...pkg}
                  selected={form.packageId === pkg.id}
                  onSelect={id => update('packageId', id)}
                />
              ))}
            </div>
          </div>

          {/* Grupo grande */}
          {isLargeGroup && (
            <div className="border border-[var(--accent-amber)]/30 bg-[var(--accent-amber)]/5 rounded-lg p-4">
              <p className="text-sm text-[var(--accent-amber)] font-semibold">Grupo grande ({form.partySize} personas)</p>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                Para grupos de mas de {LARGE_GROUP_THRESHOLD} personas, nuestro administrador se encargara
                de asignarte la mejor ubicacion. Tu reserva sera creada y el equipo te contactara
                para confirmar la mesa.
              </p>
            </div>
          )}

          {form.partySize >= 15 && !isLargeGroup && (
            <div className="border border-[var(--accent-amber)]/30 bg-[var(--accent-amber)]/5 rounded-lg p-4">
              <p className="text-sm text-[var(--accent-amber)] font-semibold">Grupo grande detectado</p>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                Para reservas de 15 o mas personas, te recomendamos confirmar los detalles
                con uno de nuestros asesores para garantizar la mejor experiencia.
              </p>
            </div>
          )}

          <button
            type="submit"
            className="w-full py-4 bg-[var(--accent-gold)] text-[var(--bg-primary)] rounded-xl font-bold text-lg hover:bg-[var(--accent-gold-light)] transition-all"
          >
            {isLargeGroup ? 'Continuar — Solicitar Reserva' : 'Continuar — Elegir Zona'}
          </button>
        </form>
      </main>
      <Footer />
    </>
  );
}
