'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export default function MiReservaClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [code, setCode] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const prefill = searchParams.get('code');
    if (prefill && !code) {
      setCode(prefill.toUpperCase().slice(0, 8));
    }
  }, [searchParams, code]);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!code.trim() || !phone.trim()) {
      setError('Completa ambos campos');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch(`/api/reservations/lookup?code=${encodeURIComponent(code.trim())}&phone=${encodeURIComponent(phone.trim())}`);
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'No se encontro la reserva');
        return;
      }

      sessionStorage.setItem('bali_my_reservation', JSON.stringify(data));
      sessionStorage.setItem('bali_my_phone', phone.trim());
      router.push(`/mi-reserva/${data.id}`);
    } catch {
      setError('Error de conexion. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Header />
      <main className="flex-1 max-w-lg mx-auto px-4 py-12 w-full">
        <div className="text-center mb-8">
          <span className="text-5xl mb-4 block">🔍</span>
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">Mi Reserva</h2>
          <p className="text-sm text-[var(--text-secondary)] mt-2">
            Busca tu reserva para verla, modificarla o cancelarla
          </p>
        </div>

        <form onSubmit={handleSearch} className="space-y-4">
          <div>
            <label className="block text-sm text-[var(--text-secondary)] mb-1">Codigo de reserva</label>
            <input
              type="text"
              value={code}
              onChange={e => { setCode(e.target.value.toUpperCase()); setError(''); }}
              className="w-full px-4 py-3 rounded-lg bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-gold)] transition-colors font-mono text-lg tracking-widest text-center uppercase"
              placeholder="XXXXXXXX"
              maxLength={8}
            />
            <p className="text-xs text-[var(--text-muted)] mt-1">Los 8 caracteres que recibiste al confirmar</p>
          </div>

          <div>
            <label className="block text-sm text-[var(--text-secondary)] mb-1">Telefono</label>
            <input
              type="tel"
              value={phone}
              onChange={e => { setPhone(e.target.value); setError(''); }}
              className="w-full px-4 py-3 rounded-lg bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-gold)] transition-colors"
              placeholder="Tu numero de telefono"
            />
          </div>

          {error && (
            <div className="p-3 rounded-lg border border-[var(--accent-red)]/30 bg-[var(--accent-red)]/5">
              <p className="text-sm text-[var(--accent-red)]">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-4 rounded-xl font-bold text-lg transition-all ${
              loading
                ? 'bg-[var(--border-color)] text-[var(--text-muted)] cursor-wait'
                : 'bg-[var(--accent-gold)] text-[var(--bg-primary)] hover:bg-[var(--accent-gold-light)]'
            }`}
          >
            {loading ? 'Buscando...' : 'Buscar Reserva'}
          </button>
        </form>
      </main>
      <Footer />
    </>
  );
}

