'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import StepIndicator from '@/components/StepIndicator';
import ZoneCard from '@/components/ZoneCard';
import DisclaimerBanner from '@/components/DisclaimerBanner';
import { ZONES, isZoneAvailable } from '@/lib/zones-data';
import type { ReservationFormData } from '@/lib/types';
import { formatTime12 } from '@/lib/types';

export default function ZonaPage() {
  const router = useRouter();
  const [formData, setFormData] = useState<ReservationFormData | null>(null);
  const [disabledZones, setDisabledZones] = useState<string[]>([]);
  const [zonePreference, setZonePreference] = useState('');

  useEffect(() => {
    router.replace('/reservar/confirmacion');
  }, [router]);

  useEffect(() => {
    const saved = sessionStorage.getItem('bali_reservation');
    if (!saved) {
      router.push('/reservar');
      return;
    }
    const parsed = JSON.parse(saved);
    setFormData(parsed);
    setZonePreference(parsed.zonePreference || '');

    if (parsed.date && parsed.time) {
      fetch(`/api/tables/availability?date=${parsed.date}&time=${parsed.time}`)
        .then(r => r.json())
        .then(data => {
          if (data.disabledZones) setDisabledZones(data.disabledZones);
        })
        .catch(() => {});
    }
  }, [router]);

  if (!formData) {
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

  const selectedDate = new Date(formData.date + 'T12:00:00');

  function handleSelectZone(slug: string) {
    const updated = { ...formData!, zonePreference };
    sessionStorage.setItem('bali_reservation', JSON.stringify(updated));
    sessionStorage.setItem('bali_selected_zone', slug);
    router.push(`/reservar/mesa/${slug}`);
  }

  function savePreference(pref: string) {
    setZonePreference(pref);
    const updated = { ...formData!, zonePreference: pref };
    sessionStorage.setItem('bali_reservation', JSON.stringify(updated));
  }

  const sortedZones = [...ZONES].sort((a, b) => {
    const aDisabled = disabledZones.includes(a.slug);
    const bDisabled = disabledZones.includes(b.slug);
    if (aDisabled && !bDisabled) return 1;
    if (!aDisabled && bDisabled) return -1;
    const aAvail = isZoneAvailable(a, selectedDate);
    const bAvail = isZoneAvailable(b, selectedDate);
    if (aAvail && !bAvail) return -1;
    if (!aAvail && bAvail) return 1;
    return a.positionOrder - b.positionOrder;
  });

  return (
    <>
      <Header />
      <main className="flex-1 ui-container max-w-3xl py-6">
        <StepIndicator current={2} />

        <div className="text-center mb-6">
          <h2 className="ui-title text-2xl">Elige tu Zona</h2>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            {formData.partySize} {formData.partySize === 1 ? 'persona' : 'personas'} — {formData.date} a las {formatTime12(formData.time)}
          </p>
        </div>

        <DisclaimerBanner compact />

        {/* Zone preference suggestion */}
        <div className="mt-4 ui-card p-4">
          <div className="flex items-start gap-3">
            <span className="text-lg mt-0.5">💡</span>
            <div className="flex-1">
              <p className="text-sm font-semibold text-[var(--accent-green)]">
                ¿Tienes preferencia por alguna zona?
              </p>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                Puedes sugerir una zona y el administrador intentara ubicarte ahi.
                <span className="text-[var(--accent-amber)] font-semibold"> Ten en cuenta que esto es solo una sugerencia</span> — la disponibilidad depende del dia y la hora. La asignacion final la confirma el restaurante.
              </p>
              <select
                value={zonePreference}
                onChange={e => savePreference(e.target.value)}
                className="mt-2 ui-select text-sm"
              >
                <option value="">Sin preferencia — elijo yo mismo</option>
                {ZONES.map(z => (
                  <option key={z.slug} value={z.name}>Sugerir: {z.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="mt-6 space-y-3">
          {sortedZones.map(zone => (
            <ZoneCard
              key={zone.slug}
              zone={zone}
              available={isZoneAvailable(zone, selectedDate)}
              partySize={formData.partySize}
              onSelect={handleSelectZone}
              disabledZone={disabledZones.includes(zone.slug)}
            />
          ))}
        </div>

        <div className="mt-6">
          <button
            onClick={() => router.push('/reservar')}
            className="text-sm text-[var(--text-muted)] hover:text-[var(--accent-green)] transition-colors"
          >
            ← Volver a datos
          </button>
        </div>
      </main>
      <Footer />
    </>
  );
}
