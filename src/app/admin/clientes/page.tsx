'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import type { DBCustomer } from '@/lib/types';

export default function ClientesPage() {
  const router = useRouter();
  const [token, setToken] = useState('');
  const [customers, setCustomers] = useState<DBCustomer[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchCustomers = useCallback(async (t: string, q: string) => {
    setLoading(true);
    try {
      const url = q ? `/api/customers?search=${encodeURIComponent(q)}` : '/api/customers';
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${t}` },
      });
      if (res.status === 401) {
        router.push('/admin');
        return;
      }
      const data = await res.json();
      setCustomers(data);
    } catch {
      // Error
    }
    setLoading(false);
  }, [router]);

  useEffect(() => {
    const t = sessionStorage.getItem('bali_admin_token');
    if (!t) { router.push('/admin'); return; }
    setToken(t);
    fetchCustomers(t, '');
  }, [router, fetchCustomers]);

  useEffect(() => {
    if (!token) return;
    const timeout = setTimeout(() => fetchCustomers(token, search), 300);
    return () => clearTimeout(timeout);
  }, [search, token, fetchCustomers]);

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      <div className="border-b border-[var(--border-color)] bg-[var(--bg-secondary)]">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-xl">🌴</span>
            <h1 className="text-sm font-bold text-[var(--accent-gold)]">CLIENTES</h1>
          </div>
          <button
            onClick={() => router.push('/admin/dashboard')}
            className="text-xs text-[var(--text-muted)] hover:text-[var(--accent-gold)]"
          >
            &larr; Dashboard
          </button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-6">
        <div className="mb-6">
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar por nombre, documento o email..."
            className="w-full max-w-md px-4 py-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-primary)] text-sm placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-gold)]"
          />
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)]">
            <p className="text-2xl font-bold text-[var(--accent-gold)]">{customers.length}</p>
            <p className="text-xs text-[var(--text-muted)]">Total clientes</p>
          </div>
          <div className="p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)]">
            <p className="text-2xl font-bold text-[var(--accent-green)]">{customers.filter(c => c.visit_count > 1).length}</p>
            <p className="text-xs text-[var(--text-muted)]">Recurrentes</p>
          </div>
          <div className="p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)]">
            <p className="text-2xl font-bold text-[var(--text-primary)]">{customers.reduce((s, c) => s + c.visit_count, 0)}</p>
            <p className="text-xs text-[var(--text-muted)]">Total visitas</p>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-[var(--text-muted)]">Cargando...</p>
          </div>
        ) : customers.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-[var(--text-muted)]">No se encontraron clientes</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--border-color)]">
                  <th className="text-left py-3 px-3 text-[var(--text-muted)] font-medium">Nombre</th>
                  <th className="text-left py-3 px-3 text-[var(--text-muted)] font-medium">Documento</th>
                  <th className="text-left py-3 px-3 text-[var(--text-muted)] font-medium">Email</th>
                  <th className="text-left py-3 px-3 text-[var(--text-muted)] font-medium">Telefono</th>
                  <th className="text-left py-3 px-3 text-[var(--text-muted)] font-medium">Visitas</th>
                  <th className="text-left py-3 px-3 text-[var(--text-muted)] font-medium">Ultima visita</th>
                </tr>
              </thead>
              <tbody>
                {customers.map(c => (
                  <tr key={c.id} className="border-b border-[var(--border-color)]/50 hover:bg-[var(--bg-card)]/50">
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        <span>{c.first_name} {c.last_name}</span>
                        {c.visit_count > 2 && (
                          <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-[var(--accent-gold)]/10 text-[var(--accent-gold)] font-semibold">
                            VIP
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-3 font-mono text-xs">{c.document_number}</td>
                    <td className="py-3 px-3 text-[var(--text-secondary)]">{c.email}</td>
                    <td className="py-3 px-3 text-[var(--text-secondary)]">{c.phone}</td>
                    <td className="py-3 px-3">
                      <span className={`font-bold ${c.visit_count > 1 ? 'text-[var(--accent-gold)]' : 'text-[var(--text-primary)]'}`}>
                        {c.visit_count}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-xs text-[var(--text-muted)]">
                      {new Date(c.last_visit).toLocaleDateString('es-CO')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
