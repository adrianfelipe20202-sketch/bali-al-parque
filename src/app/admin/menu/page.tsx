'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';

type AdminMenuItem = {
  id: string;
  category: string;
  category_icon: string;
  sort_order: number;
  name: string;
  description: string;
  price_cop: number;
  tag: string | null;
  spicy: number | null;
  image_url: string | null;
  is_hidden: boolean;
};

const EMPTY_FORM: Omit<AdminMenuItem, 'id'> = {
  category: 'Entradas',
  category_icon: '🥢',
  sort_order: 0,
  name: '',
  description: '',
  price_cop: 0,
  tag: null,
  spicy: null,
  image_url: null,
  is_hidden: false,
};

export default function AdminMenuPage() {
  const router = useRouter();
  const [token, setToken] = useState('');
  const [items, setItems] = useState<AdminMenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('__all__');

  const [showEditor, setShowEditor] = useState(false);
  const [editing, setEditing] = useState<AdminMenuItem | null>(null);
  const [form, setForm] = useState<Omit<AdminMenuItem, 'id'>>({ ...EMPTY_FORM });
  const [saving, setSaving] = useState(false);

  const fetchItems = useCallback(async (t: string) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/menu', {
        headers: { Authorization: `Bearer ${t}` },
      });
      if (res.status === 401) {
        router.push('/admin');
        return;
      }
      const data = await res.json();
      setItems(data.items || []);
    } catch {
      setError('No se pudo cargar el menú');
    }
    setLoading(false);
  }, [router]);

  useEffect(() => {
    const t = sessionStorage.getItem('bali_admin_token');
    if (!t) { router.push('/admin'); return; }
    setToken(t);
    fetchItems(t);
  }, [router, fetchItems]);

  const categories = useMemo(() => {
    const map = new Map<string, { name: string; icon: string }>();
    items.forEach(i => {
      if (!map.has(i.category)) map.set(i.category, { name: i.category, icon: i.category_icon || '🍽️' });
    });
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name, 'es'));
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter(i => {
      if (categoryFilter !== '__all__' && i.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        i.name.toLowerCase().includes(q) ||
        i.description.toLowerCase().includes(q) ||
        i.category.toLowerCase().includes(q)
      );
    });
  }, [items, query, categoryFilter]);

  function openCreate() {
    setEditing(null);
    setForm({ ...EMPTY_FORM });
    setShowEditor(true);
  }

  function openEdit(item: AdminMenuItem) {
    setEditing(item);
    const { id: _id, ...rest } = item;
    setForm({ ...rest });
    setShowEditor(true);
  }

  async function save() {
    if (!form.name.trim() || !form.category.trim()) {
      setError('Nombre y categoría son obligatorios');
      return;
    }
    if (form.price_cop < 0) {
      setError('El precio no puede ser negativo');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const res = await fetch('/api/admin/menu', {
        method: editing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(editing ? { id: editing.id, ...form } : form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo guardar');

      if (editing) {
        setItems(prev => prev.map(p => (p.id === data.id ? data : p)));
      } else {
        setItems(prev => [data, ...prev]);
      }
      setShowEditor(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error inesperado');
    }
    setSaving(false);
  }

  async function toggleHidden(item: AdminMenuItem) {
    try {
      const res = await fetch('/api/admin/menu', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ id: item.id, is_hidden: !item.is_hidden }),
      });
      const data = await res.json();
      if (!res.ok) return;
      setItems(prev => prev.map(p => (p.id === data.id ? data : p)));
    } catch {
      // ignore
    }
  }

  async function remove(item: AdminMenuItem) {
    const ok = window.confirm(`Eliminar "${item.name}"?`);
    if (!ok) return;
    try {
      const res = await fetch('/api/admin/menu', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ id: item.id }),
      });
      if (!res.ok) return;
      setItems(prev => prev.filter(p => p.id !== item.id));
    } catch {
      // ignore
    }
  }

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      <div className="border-b border-[var(--border-color)] bg-[var(--bg-secondary)]">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3">
            <span className="text-xl">📋</span>
            <h1 className="text-sm font-bold text-[var(--accent-gold)]">MENÚ (ADMIN)</h1>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button onClick={openCreate} className="text-xs px-3 py-1.5 rounded-lg bg-[var(--accent-green)] text-white font-semibold hover:opacity-90">
              + Nuevo plato
            </button>
            <button onClick={() => fetchItems(token)} className="text-xs px-3 py-1.5 rounded-lg border border-[var(--border-color)] text-[var(--text-secondary)] hover:border-[var(--accent-gold)]/40">
              Refrescar
            </button>
            <button onClick={() => router.push('/admin/dashboard')} className="text-xs text-[var(--text-muted)] hover:text-[var(--accent-gold)]">
              &larr; Dashboard
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="ui-card p-4 mb-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Buscar por nombre, descripción o categoría…"
              className="ui-input"
            />
            <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} className="ui-select">
              <option value="__all__">Todas las categorías</option>
              {categories.map(c => (
                <option key={c.name} value={c.name}>{c.icon} {c.name}</option>
              ))}
            </select>
            <div className="text-xs text-[var(--text-muted)] flex items-center justify-between px-1">
              <span>Total: {items.length}</span>
              <span>Mostrando: {filtered.length}</span>
            </div>
          </div>
          {error && <p className="text-xs text-[var(--accent-red)] mt-2">{error}</p>}
        </div>

        {loading ? (
          <p className="text-sm text-[var(--text-secondary)]">Cargando…</p>
        ) : (
          <div className="ui-card overflow-hidden">
            <div className="divide-y divide-[var(--border-color)]">
              {filtered.map(item => (
                <div key={item.id} className="p-4 flex items-start gap-3 justify-between">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm">{item.category_icon || '🍽️'}</span>
                      <span className="text-xs text-[var(--text-muted)]">{item.category}</span>
                      {item.is_hidden && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--accent-amber)]/15 text-[var(--accent-amber)] font-semibold">
                          OCULTO
                        </span>
                      )}
                    </div>
                    <p className="font-semibold text-[var(--text-primary)] truncate">{item.name}</p>
                    <p className="text-xs text-[var(--text-secondary)] mt-0.5 line-clamp-2">{item.description}</p>
                    <p className="text-xs text-[var(--accent-gold)] font-bold mt-1">
                      {item.price_cop === 0 ? 'Consultar' : new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(item.price_cop)}
                    </p>
                    {item.image_url && (
                      <p className="text-[10px] text-[var(--text-muted)] mt-1 truncate">
                        Imagen configurada
                      </p>
                    )}
                  </div>

                  <div className="shrink-0 flex flex-col items-end gap-2">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(item)} className="text-xs px-2.5 py-1.5 rounded-lg border border-[var(--border-color)] hover:border-[var(--accent-gold)]/40">
                        Editar
                      </button>
                      <button onClick={() => toggleHidden(item)} className="text-xs px-2.5 py-1.5 rounded-lg border border-[var(--border-color)] hover:border-[var(--accent-gold)]/40">
                        {item.is_hidden ? 'Mostrar' : 'Ocultar'}
                      </button>
                      <button onClick={() => remove(item)} className="text-xs px-2.5 py-1.5 rounded-lg border border-[var(--accent-red)]/40 text-[var(--accent-red)] hover:bg-[var(--accent-red)]/10">
                        Eliminar
                      </button>
                    </div>
                    <span className="text-[10px] text-[var(--text-muted)]">Orden: {item.sort_order}</span>
                  </div>
                </div>
              ))}

              {filtered.length === 0 && (
                <div className="p-6 text-center text-sm text-[var(--text-secondary)]">
                  No hay resultados.
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {showEditor && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => setShowEditor(false)}>
          <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl p-6 max-w-2xl w-full" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-[var(--accent-gold)]">
                {editing ? 'Editar plato' : 'Nuevo plato'}
              </h3>
              <button onClick={() => setShowEditor(false)} className="text-[var(--text-muted)] hover:text-[var(--accent-red)]">✕</button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <input value={form.category} onChange={e => setForm(prev => ({ ...prev, category: e.target.value }))} className="ui-input" placeholder="Categoría (ej: Entradas)" />
              <input value={form.category_icon} onChange={e => setForm(prev => ({ ...prev, category_icon: e.target.value }))} className="ui-input" placeholder="Icono (emoji)" />
              <input type="number" value={form.sort_order} onChange={e => setForm(prev => ({ ...prev, sort_order: Number(e.target.value) }))} className="ui-input" placeholder="Orden" />
              <input type="number" value={form.price_cop} onChange={e => setForm(prev => ({ ...prev, price_cop: Number(e.target.value) }))} className="ui-input" placeholder="Precio (COP)" />
              <input value={form.name} onChange={e => setForm(prev => ({ ...prev, name: e.target.value }))} className="ui-input sm:col-span-4" placeholder="Nombre del plato" />
              <textarea value={form.description} onChange={e => setForm(prev => ({ ...prev, description: e.target.value }))} className="ui-textarea sm:col-span-4" rows={4} placeholder="Descripción" />
              <input value={form.image_url || ''} onChange={e => setForm(prev => ({ ...prev, image_url: e.target.value || null }))} className="ui-input sm:col-span-4" placeholder="URL de imagen (opcional)" />
              <input value={form.tag || ''} onChange={e => setForm(prev => ({ ...prev, tag: e.target.value || null }))} className="ui-input sm:col-span-2" placeholder="Tag (opcional)" />
              <input
                type="number"
                value={form.spicy ?? ''}
                onChange={e => setForm(prev => ({ ...prev, spicy: e.target.value === '' ? null : Number(e.target.value) }))}
                className="ui-input sm:col-span-2"
                placeholder="Picante (1-3)"
              />
              <label className="sm:col-span-4 flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                <input
                  type="checkbox"
                  checked={form.is_hidden}
                  onChange={e => setForm(prev => ({ ...prev, is_hidden: e.target.checked }))}
                />
                Oculto (no aparece al público)
              </label>
            </div>

            {error && <p className="text-xs text-[var(--accent-red)] mt-3">{error}</p>}

            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setShowEditor(false)} className="text-xs px-3 py-2 rounded-lg border border-[var(--border-color)] text-[var(--text-secondary)]">
                Cancelar
              </button>
              <button
                onClick={save}
                disabled={saving}
                className={`text-xs px-4 py-2 rounded-lg font-semibold ${
                  saving ? 'bg-[var(--border-color)] text-[var(--text-muted)] cursor-wait' : 'bg-[var(--accent-green)] text-white hover:opacity-90'
                }`}
              >
                {saving ? 'Guardando…' : 'Guardar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

