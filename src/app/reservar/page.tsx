'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import StepIndicator from '@/components/StepIndicator';
import PackageCard from '@/components/PackageCard';
import { PACKAGES } from '@/lib/zones-data';
import { TIME_SLOT_OPTIONS, LARGE_GROUP_THRESHOLD, isWeekendBlocked, formatTime12 } from '@/lib/types';

export default function ReservarPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    partySize: 2,
    date: '',
    time: '',
    specialRequests: '',
    allergies: '',
    packageId: null as number | null,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [weekendBlock, setWeekendBlock] = useState(false);

  const today = new Date();
  const maxDate = new Date(today);
  maxDate.setDate(maxDate.getDate() + 30);
  const todayStr = today.toISOString().split('T')[0];
  const maxStr = maxDate.toISOString().split('T')[0];
  const isLargeGroup = form.partySize > LARGE_GROUP_THRESHOLD;

  useEffect(() => {
    if (form.date && form.time) {
      setWeekendBlock(isWeekendBlocked(form.date, form.time));
    } else {
      setWeekendBlock(false);
    }
  }, [form.date, form.time]);

  function validate(): boolean {
    const e: Record<string, string> = {};
    if (!form.firstName.trim()) e.firstName = 'Requerido';
    if (!form.lastName.trim()) e.lastName = 'Requerido';
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Email invalido';
    if (!form.phone.trim() || form.phone.replace(/\D/g, '').length < 7) e.phone = 'Telefono invalido';
    if (!form.date) e.date = 'Selecciona una fecha';
    if (!form.time) e.time = 'Selecciona una hora';
    if (form.partySize < 1 || form.partySize > 35) e.partySize = 'Entre 1 y 35 personas';
    if (weekendBlock) e.time = 'Reservas bloqueadas viernes/sabado despues de 7PM';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    if (!validate()) return;
    sessionStorage.setItem('bali_reservation', JSON.stringify(form));
    sessionStorage.setItem('bali_selected_tables', JSON.stringify({
      tables: [],
      totalCapacity: 0,
      zoneSlug: null,
      zoneName: null,
    }));
    router.push('/reservar/confirmacion');
  }

  function update(field: string, value: string | number | null) {
    setForm(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => { const n = { ...prev }; delete n[field]; return n; });
  }

  return (
    <>
      <Header />
      <main className="flex-1 ui-container max-w-3xl py-6">
        <StepIndicator current={1} />

        <div className="text-center mb-8">
          <h2 className="ui-title text-2xl">Datos de la Reserva</h2>
          <p className="ui-subtitle mt-1">Completa tus datos para continuar</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 ui-card p-5 sm:p-7">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-[var(--text-secondary)] mb-1">Nombre *</label>
              <input
                type="text"
                value={form.firstName}
                onChange={e => update('firstName', e.target.value)}
                className={`ui-input ${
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
                className={`ui-input ${
                  errors.lastName ? 'border-[var(--accent-red)]' : 'border-[var(--border-color)]'
                }`}
                placeholder="Tu apellido"
              />
              {errors.lastName && <p className="text-xs text-[var(--accent-red)] mt-1">{errors.lastName}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-[var(--text-secondary)] mb-1">Correo electronico *</label>
              <input
                type="email"
                value={form.email}
                onChange={e => update('email', e.target.value)}
                className={`ui-input ${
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
                className={`ui-input ${
                  errors.phone ? 'border-[var(--accent-red)]' : 'border-[var(--border-color)]'
                }`}
                placeholder="300 123 4567"
              />
              {errors.phone && <p className="text-xs text-[var(--accent-red)] mt-1">{errors.phone}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm text-[var(--text-secondary)] mb-1">Personas *</label>
              <select
                value={form.partySize}
                onChange={e => update('partySize', parseInt(e.target.value))}
                className="ui-select"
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
                className={`ui-input ${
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
                className={`ui-select ${
                  errors.time ? 'border-[var(--accent-red)]' : 'border-[var(--border-color)]'
                }`}
              >
                <option value="">Seleccionar...</option>
                {TIME_SLOT_OPTIONS.map(t => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
              {errors.time && <p className="text-xs text-[var(--accent-red)] mt-1">{errors.time}</p>}
            </div>
          </div>

          {weekendBlock && (
            <div className="ui-alert-danger">
              <p className="text-sm font-bold text-[var(--accent-red)]">Reservas bloqueadas</p>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                Los viernes y sabados a partir de las {formatTime12('19:00')} las reservas en linea estan bloqueadas.
                Si deseas reservar, envia tus datos por WhatsApp y el administrador creara tu reserva.
              </p>
              <a
                href="https://wa.me/573172254545?text=Hola%2C%20quiero%20hacer%20una%20reserva%20para%20el%20viernes%2Fsabado%20en%20la%20noche"
                target="_blank"
                rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 mt-3 px-4 py-2 bg-[#25D366] text-white rounded-lg text-sm font-semibold hover:bg-[#20BD5A] transition-all"
              >
                Reservar por WhatsApp
              </a>
            </div>
          )}

          {/* Alergias - campo prominente */}
          <div className="ui-alert-warning">
            <div className="flex items-start gap-3">
              <span className="text-2xl mt-0.5">⚠️</span>
              <div className="flex-1">
                <label className="block text-sm font-bold text-[var(--accent-amber)] mb-1">
                  ¿Tienes alguna alergia alimentaria?
                </label>
                <p className="text-xs text-[var(--text-secondary)] mb-2">
                  Es muy importante que nos informes si eres alergico a algun alimento para tu seguridad.
                  Dejanos saber cualquier alergia o restriccion alimentaria.
                </p>
                <textarea
                  value={form.allergies}
                  onChange={e => update('allergies', e.target.value)}
                  rows={2}
                  className="ui-textarea border-[var(--accent-amber)]/30"
                  placeholder="Ej: Alergico a mariscos, intolerante a la lactosa, celiaco..."
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm text-[var(--text-secondary)] mb-1">Motivo o especificaciones (opcional)</label>
            <textarea
              value={form.specialRequests}
              onChange={e => update('specialRequests', e.target.value)}
              rows={3}
              className="ui-textarea"
              placeholder="Ej: Cumpleanos, aniversario, reunion corporativa..."
            />
          </div>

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

          {isLargeGroup && (
            <div className="ui-alert-warning">
              <p className="text-sm text-[var(--accent-amber)] font-semibold">Grupo grande ({form.partySize} personas)</p>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                Para grupos de mas de {LARGE_GROUP_THRESHOLD} personas, nuestro administrador se encargara
                de asignarte la mejor ubicacion. Tu reserva sera creada y el equipo te contactara
                para confirmar la mesa.
              </p>
            </div>
          )}

          {form.partySize >= 15 && !isLargeGroup && (
            <div className="ui-alert-warning">
              <p className="text-sm text-[var(--accent-amber)] font-semibold">Grupo grande detectado</p>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                Para reservas de 15 o mas personas, te recomendamos confirmar los detalles
                con uno de nuestros asesores para garantizar la mejor experiencia.
              </p>
            </div>
          )}

          <button
            type="submit"
            disabled={weekendBlock}
            className={`w-full py-4 rounded-xl font-bold text-lg transition-all ${
              weekendBlock
                ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                : 'bg-[var(--accent-green)] text-white hover:opacity-90'
            }`}
          >
            {isLargeGroup ? 'Continuar — Solicitar Reserva' : 'Continuar — Confirmar Reserva'}
          </button>
        </form>
      </main>
      <Footer />
    </>
  );
}
