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

export default function ZonaPage() {
  const router = useRouter();
  const [formData, setFormData] = useState<ReservationFormData | null>(null);

  useEffect(() => {
    const saved = sessionStorage.getItem('bali_reservation');
    if (!saved) {
      router.push('/reservar');
      return;
    }
    setFormData(JSON.parse(saved));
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
    sessionStorage.setItem('bali_selected_zone', slug);
    router.push(`/reservar/mesa/${slug}`);
  }

  const sortedZones = [...ZONES].sort((a, b) => {
    const aAvail = isZoneAvailable(a, selectedDate);
    const bAvail = isZoneAvailable(b, selectedDate);
    if (aAvail && !bAvail) return -1;
    if (!aAvail && bAvail) return 1;
    return a.positionOrder - b.positionOrder;
  });

  return (
    <>
      <Header />
      <main className="flex-1 max-w-3xl mx-auto px-4 py-6 w-full">
        <StepIndicator current={2} />

        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">Elige tu Zona</h2>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            {formData.partySize} {formData.partySize === 1 ? 'persona' : 'personas'} — {formData.date} a las {formData.time}
          </p>
        </div>

        <DisclaimerBanner compact />

        <div className="mt-6 space-y-3">
          {sortedZones.map(zone => (
            <ZoneCard
              key={zone.slug}
              zone={zone}
              available={isZoneAvailable(zone, selectedDate)}
              partySize={formData.partySize}
              onSelect={handleSelectZone}
            />
          ))}
        </div>

        <div className="mt-6">
          <button
            onClick={() => router.push('/reservar')}
            className="text-sm text-[var(--text-muted)] hover:text-[var(--accent-gold)] transition-colors"
          >
            ← Volver a datos
          </button>
        </div>
      </main>
      <Footer />
    </>
  );
}
