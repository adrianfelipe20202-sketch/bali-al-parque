'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import StepIndicator from '@/components/StepIndicator';
import TableMap from '@/components/TableMap';
import DisclaimerBanner from '@/components/DisclaimerBanner';
import { ZONES } from '@/lib/zones-data';
import { supabase } from '@/lib/supabase';
import type { ReservationFormData } from '@/lib/types';
import { getConflictingTimeSlots, formatTime12 } from '@/lib/types';

export default function MesaPage() {
  const router = useRouter();
  const params = useParams();
  const zoneSlug = params.zoneSlug as string;

  const [formData, setFormData] = useState<ReservationFormData | null>(null);
  const [reservedTables, setReservedTables] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const zone = ZONES.find(z => z.slug === zoneSlug);

  useEffect(() => {
    router.replace('/reservar/confirmacion');
  }, [router]);

  useEffect(() => {
    const saved = sessionStorage.getItem('bali_reservation');
    if (!saved) {
      router.push('/reservar');
      return;
    }
    const data = JSON.parse(saved) as ReservationFormData;
    setFormData(data);

    async function loadReservations() {
      try {
        const conflictingSlots = getConflictingTimeSlots(data.time);
        const [resResult, disabledResult] = await Promise.all([
          supabase
            .from('reservations')
            .select('table_label, merged_tables')
            .eq('zone_slug', zoneSlug)
            .eq('reservation_date', data.date)
            .in('reservation_time', conflictingSlots)
            .in('status', ['pending', 'confirmed']),
          supabase
            .from('disabled_tables')
            .select('table_label')
            .eq('zone_slug', zoneSlug),
        ]);

        const reserved = new Set<string>();
        if (resResult.data) {
          resResult.data.forEach(r => {
            reserved.add(r.table_label);
            if (r.merged_tables) {
              r.merged_tables.forEach((t: string) => reserved.add(t));
            }
          });
        }
        if (disabledResult.data) {
          disabledResult.data.forEach(d => reserved.add(d.table_label));
        }
        setReservedTables(Array.from(reserved));
      } catch {
        // If Supabase not configured yet, continue with no reserved tables
      }
      setLoading(false);
    }

    loadReservations();
  }, [router, zoneSlug]);

  if (!zone) {
    return (
      <>
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <p className="text-[var(--accent-red)]">Zona no encontrada</p>
        </main>
        <Footer />
      </>
    );
  }

  if (!formData || loading) {
    return (
      <>
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin text-4xl mb-4">🌴</div>
            <p className="text-[var(--text-muted)]">Cargando mesas...</p>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  function handleConfirm(tables: string[], totalCapacity: number) {
    const selectionData = {
      tables,
      totalCapacity,
      zoneSlug: zone!.slug,
      zoneName: zone!.name,
    };
    sessionStorage.setItem('bali_selected_tables', JSON.stringify(selectionData));
    router.push('/reservar/confirmacion');
  }

  return (
    <>
      <Header />
      <main className="flex-1 ui-container max-w-4xl py-6">
        <StepIndicator current={3} />

        <div className="text-center mb-4">
          <h2 className="ui-title text-2xl">Selecciona tu Mesa</h2>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            {zone.name} — {formData.partySize} personas — {formData.date} a las {formatTime12(formData.time)}
          </p>
        </div>

        <DisclaimerBanner />

        <div className="mt-6">
          <TableMap
            zone={zone}
            reservedTables={reservedTables}
            partySize={formData.partySize}
            onConfirm={handleConfirm}
          />
        </div>

        <div className="mt-4">
          <button
            onClick={() => router.push('/reservar/zona')}
            className="text-sm text-[var(--text-muted)] hover:text-[var(--accent-green)] transition-colors"
          >
            ← Volver a zonas
          </button>
        </div>
      </main>
      <Footer />
    </>
  );
}
