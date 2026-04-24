'use client';

import React, { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import type { DBReservation, DBCustomer, AdminCustomTable } from '@/lib/types';
import { TIME_SLOT_OPTIONS, formatTime12 } from '@/lib/types';
import { ZONES } from '@/lib/zones-data';
import { PACKAGES, formatPrice } from '@/lib/zones-data';
import { getWhatsAppSelfConfirmationLink } from '@/lib/whatsapp';

const TableAssigner = dynamic(() => import('@/components/TableAssigner'), {
  ssr: false,
  loading: () => (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl p-6 max-w-lg w-full">
        <p className="text-sm text-[var(--text-secondary)]">Cargando asignador de mesas…</p>
      </div>
    </div>
  ),
});

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  pending: { label: 'Pendiente', color: 'var(--accent-amber)' },
  confirmed: { label: 'Confirmada', color: 'var(--accent-green)' },
  seated: { label: 'Sentado', color: '#3b82f6' },
  cancelled: { label: 'Cancelada', color: 'var(--accent-red)' },
  completed: { label: 'Completada', color: '#8b5cf6' },
  no_show: { label: 'No llego', color: '#6b7280' },
};

const SOURCE_LABELS: Record<string, { label: string; icon: string }> = {
  web: { label: 'Web', icon: '🌐' },
  whatsapp: { label: 'WhatsApp', icon: '💬' },
  walkin: { label: 'Sin reserva', icon: '🚶' },
  admin: { label: 'Admin', icon: '👤' },
};

interface NewReservationForm {
  first_name: string;
  last_name: string;
  phone: string;
  email: string;
  document_number: string;
  party_size: number;
  reservation_date: string;
  reservation_time: string;
  allergies: string;
  special_requests: string;
  zone_preference: string;
  package_id: number | null;
  source: 'whatsapp' | 'admin' | 'walkin';
}

interface ParsedWhatsAppReservation {
  first_name: string;
  last_name: string;
  phone: string;
  document_number?: string;
  reservation_date: string;
  reservation_time: string;
  party_size: number;
  zone_preference?: string;
  notes?: string;
  package_id?: number;
  package_name?: string;
}

interface OperationalTimeBlock {
  id: string;
  block_date: string; // YYYY-MM-DD
  start_time: string; // HH:MM:SS
  end_time: string;   // HH:MM:SS
  zone_slug: string | null;
  reason: string | null;
  created_at: string;
}

const EMPTY_FORM: NewReservationForm = {
  first_name: '',
  last_name: '',
  phone: '',
  email: '',
  document_number: '',
  party_size: 2,
  reservation_date: new Date().toISOString().split('T')[0],
  reservation_time: '',
  allergies: '',
  special_requests: '',
  zone_preference: '',
  package_id: null,
  source: 'admin',
};

export default function DashboardPage() {
  const router = useRouter();
  const [token, setToken] = useState('');
  const [reservations, setReservations] = useState<DBReservation[]>([]);
  const [customers, setCustomers] = useState<DBCustomer[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [assigningReservation, setAssigningReservation] = useState<DBReservation | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [showNewReservation, setShowNewReservation] = useState(false);
  const [showTableManager, setShowTableManager] = useState(false);
  const [customTables, setCustomTables] = useState<AdminCustomTable[]>([]);
  const [operationalBlocks, setOperationalBlocks] = useState<OperationalTimeBlock[]>([]);
  const [creatingCustom, setCreatingCustom] = useState(false);
  const [customError, setCustomError] = useState('');
  const [newTableZone, setNewTableZone] = useState(ZONES[0]?.slug || '');
  const [newTableLabel, setNewTableLabel] = useState('');
  const [newTableCapacity, setNewTableCapacity] = useState(2);
  const [newForm, setNewForm] = useState<NewReservationForm>({ ...EMPTY_FORM });
  const [submittingNew, setSubmittingNew] = useState(false);
  const [newError, setNewError] = useState('');

  const [showPasteWhatsApp, setShowPasteWhatsApp] = useState(false);
  const [whatsText, setWhatsText] = useState('');
  const [parsedWhats, setParsedWhats] = useState<ParsedWhatsAppReservation | null>(null);
  const [whatsError, setWhatsError] = useState('');
  const [creatingWhats, setCreatingWhats] = useState(false);
  const [updatingPackId, setUpdatingPackId] = useState<string | null>(null);
  const [editingPartyId, setEditingPartyId] = useState<string | null>(null);
  const [editingPartyValue, setEditingPartyValue] = useState(0);
  const knownReservationIdsRef = useRef<Set<string>>(new Set());
  const hasBootstrappedRef = useRef(false);
  const suppressAutoMapRef = useRef(false);
  const lastUpdatedAtRef = useRef<string | null>(null);
  const [page, setPage] = useState(1);
  const pageSize = 30;
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});

  const toggleSection = (key: string) => setExpandedSections(prev => ({ ...prev, [key]: !prev[key] }));

  const [showBlocksManager, setShowBlocksManager] = useState(false);
  const [creatingBlock, setCreatingBlock] = useState(false);
  const [blocksError, setBlocksError] = useState('');
  const [blockDate, setBlockDate] = useState(new Date().toISOString().split('T')[0]);
  const [blockStart, setBlockStart] = useState('19:00');
  const [blockEnd, setBlockEnd] = useState('23:59');
  const [blockZone, setBlockZone] = useState<string>('__all__');
  const [blockReason, setBlockReason] = useState('');

  const fetchReservations = useCallback(async (t: string, date: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/reservations?date=${date}&lite=1`, {
        headers: { Authorization: `Bearer ${t}` },
      });
      if (res.status === 401) {
        sessionStorage.removeItem('bali_admin_token');
        router.push('/admin');
        return;
      }
      const data = await res.json();
      const list: DBReservation[] = data;
      const previousIds = knownReservationIdsRef.current;
      const newIncoming = list.filter(r => !previousIds.has(r.id));
      knownReservationIdsRef.current = new Set(list.map(r => r.id));
      setReservations(list);
      setPage(1);

      const firstSync = previousIds.size === 0 && !hasBootstrappedRef.current;
      hasBootstrappedRef.current = true;

      const shouldGoToMapa =
        !firstSync &&
        !suppressAutoMapRef.current &&
        newIncoming.some(r => !r.table_label && r.status !== 'cancelled');

      if (shouldGoToMapa) router.push('/admin/mapa');
    } catch {
      // Error loading
    }
    setLoading(false);
  }, [router]);

  const fetchCustomers = useCallback(async (t: string) => {
    try {
      const res = await fetch('/api/customers', {
        headers: { Authorization: `Bearer ${t}` },
      });
      if (res.ok) {
        const data = await res.json();
        setCustomers(data);
      }
    } catch {
      // Error loading customers
    }
  }, []);

  const fetchCustomTables = useCallback(async (t: string) => {
    try {
      const res = await fetch('/api/admin/tables', {
        headers: { Authorization: `Bearer ${t}` },
      });
      if (res.ok) {
        const data = await res.json();
        setCustomTables(data.custom_tables || []);
        setOperationalBlocks(data.operational_blocks || []);
      }
    } catch {
      // Error loading custom tables
    }
  }, []);

  useEffect(() => {
    const t = sessionStorage.getItem('bali_admin_token');
    if (!t) {
      router.push('/admin');
      return;
    }
    setToken(t);
    fetchReservations(t, selectedDate);
    fetchCustomers(t);
    fetchCustomTables(t);
  }, [router, selectedDate, fetchReservations, fetchCustomers, fetchCustomTables]);

  useEffect(() => {
    if (!token) return;

    async function tick() {
      if (document.visibilityState !== 'visible') return;
      try {
        const res = await fetch(`/api/reservations/meta?date=${selectedDate}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) return;
        const meta = await res.json();
        const latest = meta.latestUpdatedAt as string | null;
        if (!lastUpdatedAtRef.current) {
          lastUpdatedAtRef.current = latest;
          return;
        }
        if (latest && latest !== lastUpdatedAtRef.current) {
          lastUpdatedAtRef.current = latest;
          fetchReservations(token, selectedDate);
        }
      } catch {
        // ignore
      }
    }

    const timer = window.setInterval(tick, 120000);
    tick();
    return () => window.clearInterval(timer);
  }, [token, selectedDate, fetchReservations]);

  function getCustomerVisits(docNumber: string): number {
    const c = customers.find(cu => cu.document_number === docNumber);
    return c?.visit_count || 0;
  }

  async function updateStatus(id: string, status: string, opts?: { free_table?: boolean }) {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/reservations/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status, free_table: opts?.free_table, cancelled_by: status === 'cancelled' ? 'admin' : undefined }),
      });
      if (res.ok) {
        const updated = await res.json();
        setReservations(prev => prev.map(r => (r.id === id ? updated : r)));
        lastUpdatedAtRef.current = null;
        fetchReservations(token, selectedDate);
      } else {
        const err = await res.json().catch(() => ({ error: `Error ${res.status}` }));
        alert(`Error al actualizar: ${err.error || res.statusText}`);
      }
    } catch (e) {
      alert('Error de conexion al actualizar la reserva');
      console.error('updateStatus error:', e);
    }
    setUpdatingId(null);
  }

  async function handleAssignTable(reservationId: string, zoneSlug: string, zoneName: string, tableLabel: string, mergedTables: string[] | null, totalCapacity: number) {
    setUpdatingId(reservationId);
    try {
      const res = await fetch(`/api/reservations/${reservationId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          zone_slug: zoneSlug,
          zone_name: zoneName,
          table_label: tableLabel,
          merged_tables: mergedTables,
          total_capacity: totalCapacity,
          assigned_by_admin: true,
        }),
      });
      if (res.ok) {
        const updated = await res.json();
        setReservations(prev => prev.map(r => r.id === reservationId ? updated : r));
        lastUpdatedAtRef.current = null;
        fetchReservations(token, selectedDate);
      } else {
        const err = await res.json().catch(() => ({ error: `Error ${res.status}` }));
        alert(`Error al asignar mesa: ${err.error || res.statusText}`);
      }
    } catch (e) {
      alert('Error de conexion al asignar mesa');
      console.error('handleAssignTable error:', e);
    }
    setUpdatingId(null);
    setAssigningReservation(null);
  }

  async function clearTableAssignment(reservationId: string) {
    setUpdatingId(reservationId);
    try {
      const res = await fetch(`/api/reservations/${reservationId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          table_label: null,
          zone_slug: null,
          zone_name: null,
          merged_tables: null,
          total_capacity: null,
        }),
      });
      if (res.ok) {
        const updated = await res.json();
        setReservations(prev => prev.map(r => (r.id === reservationId ? updated : r)));
        lastUpdatedAtRef.current = null;
        fetchReservations(token, selectedDate);
      } else {
        const err = await res.json().catch(() => ({ error: `Error ${res.status}` }));
        alert(`Error al liberar mesa: ${err.error || res.statusText}`);
      }
    } catch (e) {
      alert('Error de conexion al liberar mesa');
      console.error('clearTableAssignment error:', e);
    }
    setUpdatingId(null);
  }

  async function updatePackage(reservationId: string, packageIdValue: string) {
    setUpdatingPackId(reservationId);
    const packageId = packageIdValue ? Number(packageIdValue) : null;
    const selected = packageId ? PACKAGES.find(p => p.id === packageId) : null;
    try {
      const res = await fetch(`/api/reservations/${reservationId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          package_id: packageId,
          package_name: selected?.name || null,
        }),
      });
      if (res.ok) {
        const updated = await res.json();
        setReservations(prev => prev.map(r => (r.id === reservationId ? updated : r)));
      }
    } catch {
      // ignore
    }
    setUpdatingPackId(null);
  }

  async function updatePartySize(reservationId: string, newSize: number) {
    if (newSize < 1 || newSize > 50) return;
    setUpdatingId(reservationId);
    try {
      const res = await fetch(`/api/reservations/${reservationId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ party_size: newSize }),
      });
      if (res.ok) {
        const updated = await res.json();
        setReservations(prev => prev.map(r => (r.id === reservationId ? updated : r)));
      }
    } catch {
      // Error
    }
    setUpdatingId(null);
    setEditingPartyId(null);
  }

  async function exportExcel() {
    const res = await fetch(`/api/admin/export?date=${selectedDate}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reservas-bali-${selectedDate}.xlsx`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function openNewReservation(source: 'whatsapp' | 'admin' | 'walkin') {
    const now = new Date();
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes() < 30 ? '00' : '30'}`;
    setNewForm({
      ...EMPTY_FORM,
      source,
      reservation_date: selectedDate,
      reservation_time: source === 'walkin' ? currentTime : '',
    });
    setNewError('');
    setShowNewReservation(true);
  }

  function normalizeLineKey(key: string): string {
    return key
      .toLowerCase()
      .trim()
      .replace(/\s+/g, ' ')
      .replace(/á/g, 'a')
      .replace(/é/g, 'e')
      .replace(/í/g, 'i')
      .replace(/ó/g, 'o')
      .replace(/ú/g, 'u')
      .replace(/ñ/g, 'n');
  }

  function parseWhatsAppText(text: string): ParsedWhatsAppReservation {
    const lines = text
      .split('\n')
      .map(l => l.trim())
      .filter(Boolean);

    const kv: Record<string, string> = {};
    for (const line of lines) {
      const idx = line.indexOf(':');
      if (idx === -1) continue;
      const k = normalizeLineKey(line.slice(0, idx));
      const v = line.slice(idx + 1).trim();
      if (k && v) kv[k] = v;
    }

    const rawName = kv['nombre'] || kv['name'] || '';
    const nameParts = rawName.split(/\s+/).filter(Boolean);
    const first_name = nameParts[0] || '';
    const last_name = nameParts.slice(1).join(' ') || '—';

    const phone = (kv['telefono'] || kv['teléfono'] || kv['celular'] || kv['phone'] || '')
      .replace(/[^\d+]/g, '')
      .slice(0, 20);

    const doc = (kv['documento'] || kv['cedula'] || kv['cédula'] || kv['cc'] || kv['doc'] || '')
      .replace(/\s+/g, '')
      .replace(/[^0-9a-zA-Z-]/g, '')
      .slice(0, 20);

    let date = (kv['fecha'] || '').trim();
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(date)) {
      const [dd, mm, yyyy] = date.split('/');
      date = `${yyyy}-${mm}-${dd}`;
    }

    const time = (kv['hora'] || '').trim();
    const partyRaw = (kv['personas'] || kv['cantidad'] || '').trim();
    const party_size = Number((partyRaw.match(/\d+/)?.[0] || '0'));

    const zone_preference = (kv['zona'] || kv['zone'] || '').trim();
    const notes = (kv['notas'] || kv['nota'] || kv['observaciones'] || kv['comentarios'] || '').trim();
    const packRaw = (kv['pack'] || kv['paquete'] || kv['package'] || '').trim().toLowerCase();
    const packIdFromText = (() => {
      if (!packRaw) return null;
      const matchPrice = packRaw.match(/(\d{2,3})\s*k/);
      if (matchPrice) {
        const price = Number(matchPrice[1]) * 1000;
        const found = PACKAGES.find(p => p.price === price);
        if (found) return found.id;
      }
      const foundByName = PACKAGES.find(p => p.name.toLowerCase().includes(packRaw) || packRaw.includes(p.name.toLowerCase()));
      return foundByName?.id || null;
    })();

    if (!first_name || !phone || !date || !time || !party_size) {
      throw new Error('Faltan datos. Incluye Nombre, Teléfono, Fecha, Hora y Personas.');
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('Fecha inválida. Usa AAAA-MM-DD (ej: 2026-04-25).');
    if (!/^\d{2}:\d{2}$/.test(time)) throw new Error('Hora inválida. Usa HH:MM (ej: 19:30).');

    return {
      first_name,
      last_name,
      phone,
      document_number: doc || undefined,
      reservation_date: date,
      reservation_time: time,
      party_size,
      zone_preference: zone_preference || undefined,
      notes: notes || undefined,
      package_id: packIdFromText || undefined,
      package_name: packIdFromText ? (PACKAGES.find(p => p.id === packIdFromText)?.name || undefined) : undefined,
    };
  }

  function openPasteWhatsApp() {
    setWhatsText('');
    setParsedWhats(null);
    setWhatsError('');
    setShowPasteWhatsApp(true);
  }

  async function createOperationalBlock() {
    if (!blockDate || !blockStart || !blockEnd) {
      setBlocksError('Fecha, hora inicio y hora fin son obligatorias');
      return;
    }
    setCreatingBlock(true);
    setBlocksError('');
    try {
      const res = await fetch('/api/admin/tables', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          type: 'time_block',
          block_date: blockDate,
          start_time: blockStart,
          end_time: blockEnd,
          zone_slug: blockZone === '__all__' ? null : blockZone,
          reason: blockReason.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo crear el bloqueo');
      await fetchCustomTables(token);
      setBlockReason('');
    } catch (e) {
      setBlocksError(e instanceof Error ? e.message : 'Error inesperado');
    }
    setCreatingBlock(false);
  }

  async function deleteOperationalBlock(id: string) {
    try {
      const res = await fetch('/api/admin/tables', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ type: 'time_block', id }),
      });
      if (!res.ok) return;
      setOperationalBlocks(prev => prev.filter(b => b.id !== id));
    } catch {
      // ignore
    }
  }

  function handleParseWhats() {
    try {
      setWhatsError('');
      setParsedWhats(parseWhatsAppText(whatsText));
    } catch (e) {
      setParsedWhats(null);
      setWhatsError(e instanceof Error ? e.message : 'No se pudo interpretar el texto.');
    }
  }

  async function createFromWhatsAppPaste() {
    if (!parsedWhats) return;
    suppressAutoMapRef.current = true;
    setCreatingWhats(true);
    setWhatsError('');
    try {
      const res = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          reservation_date: parsedWhats.reservation_date,
          reservation_time: parsedWhats.reservation_time,
          party_size: parsedWhats.party_size,
          first_name: parsedWhats.first_name,
          last_name: parsedWhats.last_name,
          phone: parsedWhats.phone,
          document_number: parsedWhats.document_number || '',
          email: '',
          allergies: null,
          special_requests: parsedWhats.notes || null,
          zone_preference: parsedWhats.zone_preference || null,
          package_id: parsedWhats.package_id || null,
          package_name: parsedWhats.package_name || null,
          status: 'pending',
          source: 'whatsapp',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo crear la reserva');
      const whatsLink = getWhatsAppSelfConfirmationLink({
        phone: parsedWhats.phone,
        code: data.id.slice(0, 8).toUpperCase(),
        name: parsedWhats.first_name,
        date: parsedWhats.reservation_date,
        time: parsedWhats.reservation_time,
        partySize: parsedWhats.party_size,
        packageName: parsedWhats.package_name || undefined,
      });
      if (whatsLink) window.open(whatsLink, '_blank');
      setShowPasteWhatsApp(false);
      setWhatsText('');
      setParsedWhats(null);
      await fetchReservations(token, selectedDate);
      const fresh = await fetch(`/api/reservations?date=${parsedWhats.reservation_date}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (fresh.ok) {
        const list: DBReservation[] = await fresh.json();
        const created = list.find(r => r.id === data.id) || null;
        if (created) {
          setAssigningReservation(created);
        }
      }
    } catch (e) {
      setWhatsError(e instanceof Error ? e.message : 'Error inesperado');
    }
    setCreatingWhats(false);
    suppressAutoMapRef.current = false;
  }

  async function submitNewReservation() {
    if (!newForm.first_name.trim() || !newForm.last_name.trim() || !newForm.phone.trim()) {
      setNewError('Nombre, apellido y telefono son obligatorios');
      return;
    }
    if (!newForm.reservation_date || !newForm.reservation_time) {
      setNewError('Fecha y hora son obligatorias');
      return;
    }

    suppressAutoMapRef.current = true;
    setSubmittingNew(true);
    setNewError('');
    try {
      const res = await fetch('/api/reservations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...newForm,
          first_name: newForm.first_name.trim(),
          last_name: newForm.last_name.trim(),
          phone: newForm.phone.trim(),
          email: newForm.email.trim() || '',
          document_number: newForm.document_number.trim() || '',
          allergies: newForm.allergies.trim() || null,
          special_requests: newForm.special_requests.trim() || null,
          zone_preference: newForm.zone_preference || null,
          package_id: newForm.package_id,
          package_name: newForm.package_id ? (PACKAGES.find(p => p.id === newForm.package_id)?.name || null) : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al crear');

      const pkgName = newForm.package_id ? (PACKAGES.find(p => p.id === newForm.package_id)?.name || undefined) : undefined;
      const whatsLink = getWhatsAppSelfConfirmationLink({
        phone: newForm.phone.trim(),
        code: data.id.slice(0, 8).toUpperCase(),
        name: newForm.first_name.trim(),
        date: newForm.reservation_date,
        time: newForm.reservation_time,
        partySize: newForm.party_size,
        packageName: pkgName,
      });
      if (whatsLink) window.open(whatsLink, '_blank');

      setShowNewReservation(false);
      await fetchReservations(token, selectedDate);
      const fresh = await fetch(`/api/reservations?date=${newForm.reservation_date}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (fresh.ok) {
        const list: DBReservation[] = await fresh.json();
        const created = list.find(r => r.id === data.id) || null;
        if (created && created.status !== 'cancelled') {
          setAssigningReservation(created);
        }
      }
    } catch (err) {
      setNewError(err instanceof Error ? err.message : 'Error inesperado');
    }
    setSubmittingNew(false);
    suppressAutoMapRef.current = false;
  }

  async function createCustomTable() {
    const label = newTableLabel.trim().toUpperCase();
    if (!newTableZone || !label) {
      setCustomError('Zona y etiqueta son obligatorias');
      return;
    }
    if (newTableCapacity < 1 || newTableCapacity > 30) {
      setCustomError('La capacidad debe estar entre 1 y 30');
      return;
    }

    setCreatingCustom(true);
    setCustomError('');
    try {
      const res = await fetch('/api/admin/tables', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          type: 'custom_table',
          zone_slug: newTableZone,
          table_label: label,
          capacity: newTableCapacity,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo crear la mesa');
      await fetchCustomTables(token);
      setNewTableLabel('');
      setNewTableCapacity(2);
    } catch (err) {
      setCustomError(err instanceof Error ? err.message : 'Error inesperado');
    }
    setCreatingCustom(false);
  }

  async function deleteCustomTable(zoneSlug: string, tableLabel: string) {
    try {
      const res = await fetch('/api/admin/tables', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          type: 'custom_table',
          zone_slug: zoneSlug,
          table_label: tableLabel,
        }),
      });
      if (!res.ok) return;
      setCustomTables(prev => prev.filter(t => !(t.zone_slug === zoneSlug && t.table_label === tableLabel)));
    } catch {
      // Error deleting custom table
    }
  }

  const zonesWithCustom = useMemo(() => {
    return ZONES.map(zone => {
      const extras = customTables
        .filter(t => t.zone_slug === zone.slug)
        .map(t => ({
          label: t.table_label,
          capacity: t.capacity,
        }));
      if (extras.length === 0) return zone;
      return {
        ...zone,
        tables: [...zone.tables, ...extras],
      };
    });
  }, [customTables]);

  const customByZone = useMemo(() => {
    const map = new Map<string, AdminCustomTable[]>();
    customTables.forEach(t => {
      if (!map.has(t.zone_slug)) map.set(t.zone_slug, []);
      map.get(t.zone_slug)!.push(t);
    });
    return map;
  }, [customTables]);

  const activeReservations = reservations.filter(r => r.status !== 'cancelled');
  const seatedReservations = reservations.filter(r => r.status === 'seated');
  const totalPeople = activeReservations.reduce((s, r) => s + r.party_size, 0);
  const clientCancellations = reservations.filter(r => r.status === 'cancelled' && r.cancelled_by === 'client');
  const clientModified = reservations.filter(r => r.modified_by_client && r.status !== 'cancelled');
  const unassigned = reservations.filter(r => !r.table_label && !['cancelled', 'no_show', 'completed'].includes(r.status));
  const withAllergies = reservations.filter(r => r.allergies && r.status !== 'cancelled');

  const analytics = useMemo(() => {
    if (!showAnalytics) return null;
    const byHour: Record<string, { reservations: number; people: number }> = {};
    for (let h = 11; h <= 23; h++) {
      const key = h === 11 ? '11:30' : `${h.toString().padStart(2, '0')}:00`;
      byHour[key] = { reservations: 0, people: 0 };
    }
    const byZone: Record<string, { reservations: number; people: number }> = {};
    const byStatus: Record<string, number> = {};

    activeReservations.forEach(r => {
      const [rh] = r.reservation_time.split(':').map(Number);
      const hour = rh === 11 ? '11:30' : rh.toString().padStart(2, '0') + ':00';
      if (byHour[hour]) {
        byHour[hour].reservations++;
        byHour[hour].people += r.party_size;
      }
      const zone = r.zone_name || 'Sin asignar';
      if (!byZone[zone]) byZone[zone] = { reservations: 0, people: 0 };
      byZone[zone].reservations++;
      byZone[zone].people += r.party_size;
    });

    reservations.forEach(r => {
      byStatus[r.status] = (byStatus[r.status] || 0) + 1;
    });

    const maxPeopleHour = Math.max(...Object.values(byHour).map(v => v.people), 1);
    const maxPeopleZone = Math.max(...Object.values(byZone).map(v => v.people), 1);
    const peakHour = Object.entries(byHour).sort((a, b) => b[1].people - a[1].people)[0];
    const topZone = Object.entries(byZone).sort((a, b) => b[1].people - a[1].people)[0];
    const avgPartySize = activeReservations.length > 0
      ? (totalPeople / activeReservations.length).toFixed(1)
      : '0';

    return { byHour, byZone, byStatus, maxPeopleHour, maxPeopleZone, peakHour, topZone, avgPartySize };
  }, [showAnalytics, reservations, activeReservations, totalPeople]);

  const pagedReservations = useMemo(() => {
    const start = (page - 1) * pageSize;
    return reservations.slice(start, start + pageSize);
  }, [reservations, page]);

  function getSeatedDuration(seatedAt: string): string {
    const diff = Date.now() - new Date(seatedAt).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}min`;
    return `${Math.floor(mins / 60)}h ${mins % 60}min`;
  }

  function formatDateTime24(isoDate: string): string {
    return new Date(isoDate).toLocaleString('es-CO', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  }

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      {/* Top bar */}
      <div className="border-b border-[var(--border-color)] bg-[var(--bg-secondary)]">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-xl">🌴</span>
            <div>
              <h1 className="text-sm font-bold text-[var(--accent-gold)] tracking-wider">BALI AL PARQUE</h1>
              <p className="text-[10px] text-[var(--text-muted)]">Panel Admin</p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => openNewReservation('walkin')}
              className="text-xs px-3 py-1.5 bg-blue-600/20 border border-blue-500/30 rounded-lg text-blue-400 hover:bg-blue-600/30 transition-colors font-semibold"
            >
              + Walk-in
            </button>
            <button
              onClick={() => openNewReservation('whatsapp')}
              className="text-xs px-3 py-1.5 bg-[#25D366]/15 border border-[#25D366]/30 rounded-lg text-[#25D366] hover:bg-[#25D366]/25 transition-colors font-semibold"
            >
              + WhatsApp
            </button>
            <button
              onClick={openPasteWhatsApp}
              className="text-xs px-3 py-1.5 border border-[var(--border-color)] rounded-lg text-[var(--text-secondary)] hover:border-[var(--accent-gold)] transition-colors"
            >
              Pegar WhatsApp
            </button>
            <button
              onClick={() => openNewReservation('admin')}
              className="text-xs px-3 py-1.5 bg-[var(--accent-gold)]/15 border border-[var(--accent-gold)]/30 rounded-lg text-[var(--accent-gold)] hover:bg-[var(--accent-gold)]/25 transition-colors font-semibold"
            >
              + Reserva
            </button>
            <button
              onClick={() => setShowTableManager(true)}
              className="text-xs px-3 py-1.5 border border-[var(--border-color)] rounded-lg text-[var(--text-secondary)] hover:border-[var(--accent-gold)] transition-colors"
            >
              + Mesa por zona
            </button>
            <button
              onClick={() => setShowBlocksManager(true)}
              className="text-xs px-3 py-1.5 border border-[var(--border-color)] rounded-lg text-[var(--text-secondary)] hover:border-[var(--accent-gold)] transition-colors"
            >
              Bloqueos
            </button>
            <button
              onClick={() => router.push('/admin/mapa')}
              className="text-xs px-3 py-1.5 border border-[var(--border-color)] rounded-lg text-[var(--text-secondary)] hover:border-[var(--accent-gold)] transition-colors"
            >
              Mapa
            </button>
            <button
              onClick={() => router.push('/admin/menu')}
              className="text-xs px-3 py-1.5 border border-[var(--border-color)] rounded-lg text-[var(--text-secondary)] hover:border-[var(--accent-gold)] transition-colors"
            >
              Menú
            </button>
            <button
              onClick={() => router.push('/admin/clientes')}
              className="text-xs px-3 py-1.5 border border-[var(--border-color)] rounded-lg text-[var(--text-secondary)] hover:border-[var(--accent-gold)] transition-colors"
            >
              Clientes
            </button>
            <button
              onClick={() => { sessionStorage.removeItem('bali_admin_token'); router.push('/admin'); }}
              className="text-xs text-[var(--text-muted)] hover:text-[var(--accent-red)]"
            >
              Salir
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Controls */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-4">
            <input
              type="date"
              value={selectedDate}
              onChange={e => { knownReservationIdsRef.current = new Set(); hasBootstrappedRef.current = false; setSelectedDate(e.target.value); }}
              className="px-3 py-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-primary)] text-sm focus:outline-none focus:border-[var(--accent-gold)]"
            />
            <button
              onClick={() => { knownReservationIdsRef.current = new Set(); hasBootstrappedRef.current = false; setSelectedDate(new Date().toISOString().split('T')[0]); }}
              className="text-xs px-3 py-2 border border-[var(--border-color)] rounded-lg text-[var(--text-secondary)] hover:border-[var(--accent-gold)]"
            >
              Hoy
            </button>
          </div>
          <button
            onClick={exportExcel}
            className="px-4 py-2 bg-[var(--accent-green)] text-white rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity"
          >
            Exportar Excel
          </button>
        </div>

        {/* Seated alert */}
        {seatedReservations.length > 0 && (
          <div className="mb-6 p-4 rounded-xl border border-blue-500/30 bg-blue-500/5">
            <h3 className="text-sm font-semibold text-blue-400 mb-2">
              Clientes sentados ({seatedReservations.length})
            </h3>
            <div className="space-y-1">
              {seatedReservations.map(r => (
                <div key={r.id} className="flex items-center justify-between">
                  <p className="text-xs text-[var(--text-secondary)]">
                    <span className="text-blue-400 font-mono">{formatTime12(r.reservation_time)}</span>
                    {' — '}{r.first_name} {r.last_name} ({r.party_size} pers.)
                    {r.zone_name && <span className="text-[var(--text-muted)]"> | {r.zone_name}</span>}
                    {r.table_label && <span className="text-[var(--text-muted)]"> Mesa {r.table_label}</span>}
                    {r.seated_at && (
                      <span className={`ml-2 font-semibold ${
                        Date.now() - new Date(r.seated_at).getTime() > 120 * 60000 ? 'text-[var(--accent-red)]' : 'text-blue-400'
                      }`}>
                        {getSeatedDuration(r.seated_at)}
                      </span>
                    )}
                  </p>
                  <button
                    onClick={() => updateStatus(r.id, 'completed', { free_table: true })}
                    className="text-[10px] px-2 py-1 rounded bg-purple-500/10 text-purple-400 hover:bg-purple-500/20 font-semibold shrink-0 ml-2"
                  >
                    Liberar mesa
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Compact alert bar */}
        {(withAllergies.length > 0 || clientCancellations.length > 0 || clientModified.length > 0 || unassigned.length > 0) && (
          <div className="mb-6 grid grid-cols-2 sm:grid-cols-4 gap-2">
            {withAllergies.length > 0 && (
              <button onClick={() => toggleSection('allergies')} className={`p-3 rounded-xl border text-left transition-colors ${expandedSections.allergies ? 'border-[var(--accent-amber)] bg-[var(--accent-amber)]/10' : 'border-[var(--accent-amber)]/30 bg-[var(--accent-amber)]/5 hover:bg-[var(--accent-amber)]/10'}`}>
                <p className="text-lg font-bold text-[var(--accent-amber)]">{withAllergies.length}</p>
                <p className="text-[10px] text-[var(--accent-amber)]/70">Con alergias</p>
              </button>
            )}
            {unassigned.length > 0 && (
              <button onClick={() => toggleSection('unassigned')} className={`p-3 rounded-xl border text-left transition-colors ${expandedSections.unassigned ? 'border-[var(--accent-gold)] bg-[var(--accent-gold)]/10' : 'border-[var(--accent-gold)]/30 bg-[var(--accent-gold)]/5 hover:bg-[var(--accent-gold)]/10'}`}>
                <p className="text-lg font-bold text-[var(--accent-gold)]">{unassigned.length}</p>
                <p className="text-[10px] text-[var(--accent-gold)]/70">Sin mesa</p>
              </button>
            )}
            {clientCancellations.length > 0 && (
              <button onClick={() => toggleSection('cancelled')} className={`p-3 rounded-xl border text-left transition-colors ${expandedSections.cancelled ? 'border-[var(--accent-red)] bg-[var(--accent-red)]/10' : 'border-[var(--accent-red)]/30 bg-[var(--accent-red)]/5 hover:bg-[var(--accent-red)]/10'}`}>
                <p className="text-lg font-bold text-[var(--accent-red)]">{clientCancellations.length}</p>
                <p className="text-[10px] text-[var(--accent-red)]/70">Canceladas cliente</p>
              </button>
            )}
            {clientModified.length > 0 && (
              <button onClick={() => toggleSection('modified')} className={`p-3 rounded-xl border text-left transition-colors ${expandedSections.modified ? 'border-orange-500 bg-orange-500/10' : 'border-orange-500/30 bg-orange-500/5 hover:bg-orange-500/10'}`}>
                <p className="text-lg font-bold text-orange-400">{clientModified.length}</p>
                <p className="text-[10px] text-orange-400/70">Editadas cliente</p>
              </button>
            )}
          </div>
        )}

        {/* Expandable: Allergies */}
        {expandedSections.allergies && withAllergies.length > 0 && (
          <div className="mb-4 p-3 rounded-xl border border-[var(--accent-amber)]/30 bg-[var(--accent-amber)]/5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1">
              {withAllergies.map(r => (
                <p key={r.id} className="text-[11px] text-[var(--text-secondary)] truncate">
                  <span className="text-[var(--accent-amber)] font-mono">{formatTime12(r.reservation_time)}</span>
                  {' '}{r.first_name} — <span className="text-[var(--accent-red)] font-semibold">{r.allergies}</span>
                  {r.table_label && <span className="text-[var(--text-muted)]"> (M{r.table_label})</span>}
                </p>
              ))}
            </div>
          </div>
        )}

        {/* Expandable: Unassigned */}
        {expandedSections.unassigned && unassigned.length > 0 && (
          <div className="mb-4 p-3 rounded-xl border border-[var(--accent-gold)]/30 bg-[var(--accent-gold)]/5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5">
              {unassigned.map(r => (
                <div key={r.id} className="flex items-center justify-between gap-1 text-[11px]">
                  <span className="text-[var(--text-secondary)] truncate">
                    <span className="text-[var(--accent-amber)] font-mono">{formatTime12(r.reservation_time)}</span>
                    {' '}{r.first_name} ({r.party_size}p)
                  </span>
                  <button onClick={() => setAssigningReservation(r)} className="shrink-0 text-[9px] px-2 py-0.5 rounded bg-[var(--accent-gold)]/10 text-[var(--accent-gold)] hover:bg-[var(--accent-gold)]/20 font-semibold">
                    Asignar
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Expandable: Cancellations */}
        {expandedSections.cancelled && clientCancellations.length > 0 && (
          <div className="mb-4 p-3 rounded-xl border border-[var(--accent-red)]/30 bg-[var(--accent-red)]/5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1">
              {clientCancellations.map(r => (
                <p key={r.id} className="text-[11px] text-[var(--text-secondary)] truncate">
                  <span className="text-[var(--accent-red)] font-mono">{formatTime12(r.reservation_time)}</span>
                  {' '}{r.first_name} {r.last_name} ({r.party_size}p)
                </p>
              ))}
            </div>
          </div>
        )}

        {/* Expandable: Modified */}
        {expandedSections.modified && clientModified.length > 0 && (
          <div className="mb-4 p-3 rounded-xl border border-orange-500/30 bg-orange-500/5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1">
              {clientModified.map(r => (
                <p key={r.id} className="text-[11px] text-[var(--text-secondary)] truncate">
                  <span className="text-orange-400 font-mono">{formatTime12(r.reservation_time)}</span>
                  {' '}{r.first_name} {r.last_name} ({r.party_size}p)
                  {r.table_label && <span className="text-[var(--text-muted)]"> M{r.table_label}</span>}
                </p>
              ))}
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-6">
          <div className="p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)]">
            <p className="text-2xl font-bold text-[var(--accent-gold)]">{reservations.length}</p>
            <p className="text-xs text-[var(--text-muted)]">Total reservas</p>
          </div>
          <div className="p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)]">
            <p className="text-2xl font-bold text-[var(--accent-green)]">{activeReservations.length}</p>
            <p className="text-xs text-[var(--text-muted)]">Activas</p>
          </div>
          <div className="p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)]">
            <p className="text-2xl font-bold text-blue-400">{seatedReservations.length}</p>
            <p className="text-xs text-[var(--text-muted)]">Sentados</p>
          </div>
          <div className="p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)]">
            <p className="text-2xl font-bold text-[var(--text-primary)]">{totalPeople}</p>
            <p className="text-xs text-[var(--text-muted)]">Total personas</p>
          </div>
          <div className="p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)]">
            <p className="text-2xl font-bold text-[var(--text-primary)]">
              {reservations.filter(r => r.package_name).length}
            </p>
            <p className="text-xs text-[var(--text-muted)]">Con paquete</p>
          </div>
        </div>

        {/* Analytics Toggle */}
        <div className="mb-6">
          <button
            onClick={() => setShowAnalytics(!showAnalytics)}
            className="flex items-center gap-2 text-sm font-semibold text-[var(--accent-gold)] hover:text-[var(--accent-amber)] transition-colors"
          >
            <span>{showAnalytics ? '▼' : '▶'}</span>
            Analytics del dia
          </button>

          {showAnalytics && analytics && reservations.length > 0 && (
            <div className="mt-4 space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)]">
                  <p className="text-lg font-bold text-[var(--accent-amber)]">{analytics.peakHour?.[0] || '-'}</p>
                  <p className="text-[10px] text-[var(--text-muted)]">Hora pico ({analytics.peakHour?.[1].people || 0} pers.)</p>
                </div>
                <div className="p-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)]">
                  <p className="text-lg font-bold text-[var(--accent-green)]">{analytics.topZone?.[0] || '-'}</p>
                  <p className="text-[10px] text-[var(--text-muted)]">Zona top ({analytics.topZone?.[1].people || 0} pers.)</p>
                </div>
                <div className="p-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)]">
                  <p className="text-lg font-bold text-[var(--text-primary)]">{analytics.avgPartySize}</p>
                  <p className="text-[10px] text-[var(--text-muted)]">Promedio personas/reserva</p>
                </div>
                <div className="p-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)]">
                  <p className="text-lg font-bold text-[var(--accent-red)]">
                    {reservations.length > 0 ? Math.round((reservations.filter(r => r.status === 'cancelled').length / reservations.length) * 100) : 0}%
                  </p>
                  <p className="text-[10px] text-[var(--text-muted)]">Tasa cancelacion</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)]">
                  <h4 className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-3">Ocupacion por hora</h4>
                  <div className="space-y-1.5">
                    {Object.entries(analytics.byHour).map(([hour, data]) => (
                      <div key={hour} className="flex items-center gap-2">
                        <span className="text-[10px] font-mono text-[var(--text-muted)] w-10 shrink-0">{hour}</span>
                        <div className="flex-1 h-5 bg-[var(--bg-secondary)] rounded overflow-hidden relative">
                          <div
                            className="h-full rounded transition-all duration-500"
                            style={{
                              width: `${(data.people / analytics.maxPeopleHour) * 100}%`,
                              backgroundColor: data.people > 0 ? 'var(--accent-gold)' : 'transparent',
                              opacity: data.people > 0 ? 0.7 : 0,
                            }}
                          />
                          {data.people > 0 && (
                            <span className="absolute inset-0 flex items-center px-2 text-[10px] font-semibold text-[var(--text-primary)]">
                              {data.reservations} res. / {data.people} pers.
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)]">
                  <h4 className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-3">Ocupacion por zona</h4>
                  <div className="space-y-2">
                    {Object.entries(analytics.byZone)
                      .sort((a, b) => b[1].people - a[1].people)
                      .map(([zone, data]) => (
                        <div key={zone} className="flex items-center gap-2">
                          <span className="text-[10px] text-[var(--text-secondary)] w-24 shrink-0 truncate" title={zone}>{zone}</span>
                          <div className="flex-1 h-5 bg-[var(--bg-secondary)] rounded overflow-hidden relative">
                            <div
                              className="h-full rounded transition-all duration-500"
                              style={{
                                width: `${(data.people / analytics.maxPeopleZone) * 100}%`,
                                backgroundColor: 'var(--accent-green)',
                                opacity: 0.7,
                              }}
                            />
                            <span className="absolute inset-0 flex items-center px-2 text-[10px] font-semibold text-[var(--text-primary)]">
                              {data.reservations} res. / {data.people} pers.
                            </span>
                          </div>
                        </div>
                      ))}
                  </div>

                  <h4 className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mt-6 mb-3">Estados</h4>
                  <div className="flex flex-wrap gap-3">
                    {Object.entries(analytics.byStatus).map(([status, count]) => {
                      const st = STATUS_LABELS[status] || { label: status, color: '#888' };
                      return (
                        <div key={status} className="flex items-center gap-1.5">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: st.color }} />
                          <span className="text-xs text-[var(--text-secondary)]">{st.label}: <span className="font-semibold text-[var(--text-primary)]">{count}</span></span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Table */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin text-4xl mb-4">🌴</div>
            <p className="text-[var(--text-muted)]">Cargando reservas...</p>
          </div>
        ) : reservations.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-4xl mb-4">📋</p>
            <p className="text-[var(--text-muted)]">No hay reservas para esta fecha</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--border-color)]">
                  <th className="text-left py-3 px-2 text-[var(--text-muted)] font-medium">Hora</th>
                  <th className="text-left py-3 px-2 text-[var(--text-muted)] font-medium">Nombre</th>
                  <th className="text-left py-3 px-2 text-[var(--text-muted)] font-medium">Pers.</th>
                  <th className="text-left py-3 px-2 text-[var(--text-muted)] font-medium">Zona</th>
                  <th className="text-left py-3 px-2 text-[var(--text-muted)] font-medium">Mesa</th>
                  <th className="text-left py-3 px-2 text-[var(--text-muted)] font-medium">Pack</th>
                  <th className="text-left py-3 px-2 text-[var(--text-muted)] font-medium">Tel.</th>
                  <th className="text-left py-3 px-2 text-[var(--text-muted)] font-medium">Fuente</th>
                  <th className="text-left py-3 px-2 text-[var(--text-muted)] font-medium">Estado</th>
                  <th className="text-left py-3 px-2 text-[var(--text-muted)] font-medium">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {pagedReservations.map(r => {
                  const st = STATUS_LABELS[r.status] || STATUS_LABELS.pending;
                  const src = SOURCE_LABELS[r.source] || SOURCE_LABELS.web;
                  const visits = getCustomerVisits(r.document_number);
                  const isRecurring = visits > 1;
                  const isExpanded = expandedId === r.id;
                  const hasAllergy = !!r.allergies;
                  return (
                    <React.Fragment key={r.id}>
                    <tr
                      className={`border-b ${(r.special_requests || r.allergies) ? 'border-b-0' : ''} border-[var(--border-color)]/50 hover:bg-[var(--bg-card)]/50 cursor-pointer ${
                        r.cancelled_by === 'client' && r.status === 'cancelled' ? 'bg-[var(--accent-red)]/5'
                        : r.modified_by_client && r.status !== 'cancelled' ? 'bg-orange-500/5'
                        : r.status === 'seated' ? 'bg-blue-500/5'
                        : ''
                      }`}
                      onClick={() => setExpandedId(isExpanded ? null : r.id)}
                    >
                      <td className="py-3 px-2 font-mono text-[var(--accent-gold)]">
                        {formatTime12(r.reservation_time)}
                        {r.status === 'seated' && r.seated_at && (
                          <span className={`block text-[9px] font-semibold ${
                            Date.now() - new Date(r.seated_at).getTime() > 120 * 60000 ? 'text-[var(--accent-red)]' : 'text-blue-400'
                          }`}>
                            {getSeatedDuration(r.seated_at)}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-2">
                        <div className="flex items-center gap-1.5">
                          {hasAllergy && <span className="text-[var(--accent-red)] text-sm" title={`Alergia: ${r.allergies}`}>⚠</span>}
                          <div>
                            <p>{r.first_name} {r.last_name}</p>
                            <p className="text-xs text-[var(--text-muted)]">{r.document_number}</p>
                          </div>
                          {isRecurring && (
                            <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-[var(--accent-gold)]/10 text-[var(--accent-gold)] font-semibold shrink-0" title={`${visits} visitas`}>
                              {visits}x
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-2" onClick={e => e.stopPropagation()}>
                        {editingPartyId === r.id ? (
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              min={1}
                              max={50}
                              value={editingPartyValue}
                              onChange={e => setEditingPartyValue(Number(e.target.value))}
                              onKeyDown={e => {
                                if (e.key === 'Enter') updatePartySize(r.id, editingPartyValue);
                                if (e.key === 'Escape') setEditingPartyId(null);
                              }}
                              autoFocus
                              className="w-12 px-1 py-0.5 rounded bg-[var(--bg-secondary)] border border-[var(--accent-gold)] text-[var(--text-primary)] text-xs text-center focus:outline-none"
                            />
                            <button onClick={() => updatePartySize(r.id, editingPartyValue)} className="text-[9px] text-[var(--accent-green)] font-bold">OK</button>
                            <button onClick={() => setEditingPartyId(null)} className="text-[9px] text-[var(--text-muted)]">X</button>
                          </div>
                        ) : (
                          <button
                            onClick={() => { setEditingPartyId(r.id); setEditingPartyValue(r.party_size); }}
                            className="hover:text-[var(--accent-gold)] hover:underline cursor-pointer"
                            title="Click para editar"
                          >
                            {r.party_size}
                          </button>
                        )}
                      </td>
                      <td className="py-3 px-2 text-[var(--text-secondary)]">{r.zone_name || <span className="text-[var(--accent-amber)]">Sin asignar</span>}</td>
                      <td className="py-3 px-2 font-semibold">
                        {r.table_label ? (
                          <span>
                            {r.merged_tables ? r.merged_tables.join('+') : r.table_label}
                            {r.assigned_by_admin && <span className="text-[9px] text-[var(--accent-gold)] ml-1">ADM</span>}
                          </span>
                        ) : (
                          <button
                            onClick={e => { e.stopPropagation(); setAssigningReservation(r); }}
                            className="text-[10px] px-2 py-1 rounded bg-[var(--accent-amber)]/10 text-[var(--accent-amber)] hover:bg-[var(--accent-amber)]/20"
                          >
                            Asignar
                          </button>
                        )}
                      </td>
                      <td className="py-3 px-2" onClick={e => e.stopPropagation()}>
                        <select
                          value={r.package_id ?? ''}
                          disabled={updatingPackId === r.id}
                          onChange={e => updatePackage(r.id, e.target.value)}
                          className={`text-[10px] px-1.5 py-1 rounded-lg border bg-[var(--bg-secondary)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-gold)] ${
                            r.package_name ? 'border-purple-500/40' : 'border-[var(--border-color)]'
                          } ${updatingPackId === r.id ? 'opacity-50' : ''}`}
                          title={r.package_name || 'Sin pack'}
                        >
                          <option value="">—</option>
                          {PACKAGES.map(pkg => (
                            <option key={pkg.id} value={pkg.id}>{pkg.name}</option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3 px-2 text-[var(--text-secondary)] text-xs">{r.phone}</td>
                      <td className="py-3 px-2">
                        <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[var(--bg-secondary)] text-[var(--text-muted)]" title={src.label}>
                          {src.icon} {src.label}
                        </span>
                      </td>
                      <td className="py-3 px-2">
                        <span
                          className="text-xs px-2 py-1 rounded-full font-medium"
                          style={{ color: st.color, backgroundColor: `${st.color}15` }}
                        >
                          {st.label}
                          {r.cancelled_by === 'client' && r.status === 'cancelled' && ' (cliente)'}
                        </span>
                        {r.modified_by_client && r.status !== 'cancelled' && (
                          <span className="ml-1 text-[9px] px-1.5 py-0.5 rounded-full bg-orange-500/10 text-orange-400 font-medium">
                            Editada
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-2" onClick={e => e.stopPropagation()}>
                        {updatingId === r.id ? (
                          <span className="text-xs text-[var(--text-muted)]">...</span>
                        ) : (
                          <div className="flex gap-1 flex-wrap">
                            {r.status === 'pending' && (
                              <button
                                onClick={() => updateStatus(r.id, 'confirmed')}
                                className="text-[10px] px-2 py-1 rounded bg-[var(--accent-green)]/10 text-[var(--accent-green)] hover:bg-[var(--accent-green)]/20"
                              >
                                Confirmar
                              </button>
                            )}
                            {(r.status === 'confirmed' || r.status === 'pending') && (
                              <button
                                onClick={() => updateStatus(r.id, 'seated')}
                                className="text-[10px] px-2 py-1 rounded bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 font-semibold"
                              >
                                Sentar
                              </button>
                            )}
                            {r.status === 'seated' && (
                              <button
                                onClick={() => updateStatus(r.id, 'completed', { free_table: true })}
                                className="text-[10px] px-2 py-1 rounded bg-purple-500/10 text-purple-400 hover:bg-purple-500/20 font-semibold"
                              >
                                Liberar
                              </button>
                            )}
                            {(r.status === 'pending' || r.status === 'confirmed') && (
                              <>
                                <button
                                  onClick={() => updateStatus(r.id, 'no_show')}
                                  className="text-[10px] px-2 py-1 rounded bg-gray-500/10 text-gray-400 hover:bg-gray-500/20"
                                >
                                  No llego
                                </button>
                                <button
                                  onClick={() => updateStatus(r.id, 'cancelled')}
                                  className="text-[10px] px-2 py-1 rounded bg-[var(--accent-red)]/10 text-[var(--accent-red)] hover:bg-[var(--accent-red)]/20"
                                >
                                  Cancelar
                                </button>
                              </>
                            )}
                            {r.table_label && (r.status === 'pending' || r.status === 'confirmed' || r.status === 'seated') && (
                              <>
                                <button
                                  onClick={() => clearTableAssignment(r.id)}
                                  className="text-[10px] px-2 py-1 rounded bg-[var(--accent-red)]/10 text-[var(--accent-red)] hover:bg-[var(--accent-red)]/20"
                                >
                                  Quitar mesa
                                </button>
                                <button
                                  onClick={() => setAssigningReservation(r)}
                                  className="text-[10px] px-2 py-1 rounded bg-[var(--accent-gold)]/10 text-[var(--accent-gold)] hover:bg-[var(--accent-gold)]/20"
                                >
                                  Reasignar
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                    {/* Allergies + Notes inline */}
                    {(r.allergies || r.special_requests) && (
                      <tr className="border-b border-[var(--border-color)]/50">
                        <td colSpan={10} className="px-2 pb-2 pt-0">
                          <div className="flex flex-col gap-0.5 ml-1">
                            {r.allergies && (
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] text-[var(--accent-red)] font-bold">ALERGIA:</span>
                                <span className="text-[11px] text-[var(--accent-red)] font-semibold">{r.allergies}</span>
                              </div>
                            )}
                            {r.special_requests && (
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] text-[var(--accent-amber)]">Nota:</span>
                                <span className="text-[11px] text-[var(--text-secondary)] italic">{r.special_requests}</span>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {reservations.length > pageSize && (
          <div className="mt-4 flex items-center justify-between gap-3">
            <p className="text-xs text-[var(--text-muted)]">
              Mostrando {(page - 1) * pageSize + 1}-{Math.min(page * pageSize, reservations.length)} de {reservations.length}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="text-xs px-3 py-2 rounded-lg border border-[var(--border-color)] text-[var(--text-secondary)] disabled:opacity-40"
              >
                ← Anterior
              </button>
              <button
                onClick={() => setPage(p => (p * pageSize < reservations.length ? p + 1 : p))}
                disabled={page * pageSize >= reservations.length}
                className="text-xs px-3 py-2 rounded-lg border border-[var(--border-color)] text-[var(--text-secondary)] disabled:opacity-40"
              >
                Siguiente →
              </button>
            </div>
          </div>
        )}

        {/* Expanded reservation detail */}
        {expandedId && (() => {
          const r = reservations.find(res => res.id === expandedId);
          if (!r) return null;
          const visits = getCustomerVisits(r.document_number);
          const src = SOURCE_LABELS[r.source] || SOURCE_LABELS.web;
          return (
            <div className="mt-4 p-4 rounded-xl border border-[var(--accent-gold)]/20 bg-[var(--bg-card)]">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-[var(--accent-gold)]">Detalle Reserva</h3>
                <button onClick={() => setExpandedId(null)} className="text-xs text-[var(--text-muted)] hover:text-[var(--accent-red)]">Cerrar</button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
                <div>
                  <span className="text-[var(--text-muted)]">ID:</span>
                  <p className="font-mono text-xs">{r.id.slice(0, 8).toUpperCase()}</p>
                </div>
                <div>
                  <span className="text-[var(--text-muted)]">Email:</span>
                  <p className="truncate">{r.email || '-'}</p>
                </div>
                <div>
                  <span className="text-[var(--text-muted)]">Documento:</span>
                  <p>{r.document_number || '-'}</p>
                </div>
                <div>
                  <span className="text-[var(--text-muted)]">Fuente:</span>
                  <p>{src.icon} {src.label}</p>
                </div>
                <div>
                  <span className="text-[var(--text-muted)]">Visitas:</span>
                  <p className={visits > 1 ? 'text-[var(--accent-gold)] font-semibold' : ''}>
                    {visits > 1 ? `Cliente recurrente (${visits} visitas)` : 'Primera visita'}
                  </p>
                </div>
                <div>
                  <span className="text-[var(--text-muted)]">Paquete:</span>
                  <p>{r.package_name || 'Ninguno'}</p>
                </div>
                <div className="col-span-2">
                  <span className="text-[var(--text-muted)]">Editar pack:</span>
                  <select
                    value={r.package_id ?? ''}
                    disabled={updatingPackId === r.id}
                    onChange={e => updatePackage(r.id, e.target.value)}
                    className="mt-1 w-full px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] text-sm"
                  >
                    <option value="">Sin pack</option>
                    {PACKAGES.map(pkg => (
                      <option key={pkg.id} value={pkg.id}>{pkg.name}</option>
                    ))}
                  </select>
                </div>
                {r.zone_preference && (
                  <div className="col-span-2">
                    <span className="text-[var(--text-muted)]">Preferencia de zona:</span>
                    <p className="text-[var(--accent-gold)]">{r.zone_preference}</p>
                  </div>
                )}
                {r.allergies && (
                  <div className="col-span-2">
                    <span className="text-[var(--accent-red)] font-semibold">Alergias:</span>
                    <p className="text-[var(--accent-red)]">{r.allergies}</p>
                  </div>
                )}
                {r.special_requests && (
                  <div className="col-span-2">
                    <span className="text-[var(--text-muted)]">Notas:</span>
                    <p>{r.special_requests}</p>
                  </div>
                )}
                {r.seated_at && (
                  <div>
                    <span className="text-[var(--text-muted)]">Sentado:</span>
                    <p className="text-xs">{formatDateTime24(r.seated_at)}</p>
                  </div>
                )}
                {r.completed_at && (
                  <div>
                    <span className="text-[var(--text-muted)]">Salio:</span>
                    <p className="text-xs">{formatDateTime24(r.completed_at)}</p>
                  </div>
                )}
                <div>
                  <span className="text-[var(--text-muted)]">Creada:</span>
                  <p className="text-xs">{formatDateTime24(r.created_at)}</p>
                </div>
              </div>
            </div>
          );
        })()}

      </div>

      {/* Table Assigner Modal */}
      {assigningReservation && (
        <TableAssigner
          reservation={assigningReservation}
          existingReservations={reservations}
          zones={zonesWithCustom}
          onAssign={(zoneSlug, zoneName, tableLabel, mergedTables, totalCapacity) =>
            handleAssignTable(assigningReservation.id, zoneSlug, zoneName, tableLabel, mergedTables, totalCapacity)
          }
          onClose={() => setAssigningReservation(null)}
        />
      )}

      {/* Custom table manager */}
      {showTableManager && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => setShowTableManager(false)}>
          <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-[var(--accent-gold)]">Mesas extra por zona</h3>
              <button onClick={() => setShowTableManager(false)} className="text-[var(--text-muted)] hover:text-[var(--accent-red)]">✕</button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 mb-3">
              <select
                value={newTableZone}
                onChange={e => setNewTableZone(e.target.value)}
                className="px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] text-sm"
              >
                {ZONES.map(z => (
                  <option key={z.slug} value={z.slug}>{z.name}</option>
                ))}
              </select>
              <input
                type="text"
                value={newTableLabel}
                onChange={e => setNewTableLabel(e.target.value)}
                placeholder="Etiqueta (ej: X1)"
                className="px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] text-sm"
              />
              <input
                type="number"
                min={1}
                max={30}
                value={newTableCapacity}
                onChange={e => setNewTableCapacity(Number(e.target.value))}
                className="px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] text-sm"
              />
              <button
                onClick={createCustomTable}
                disabled={creatingCustom}
                className={`px-3 py-2 rounded-lg text-sm font-semibold ${
                  creatingCustom
                    ? 'bg-[var(--border-color)] text-[var(--text-muted)] cursor-wait'
                    : 'bg-[var(--accent-green)] text-white hover:opacity-90'
                }`}
              >
                {creatingCustom ? 'Creando...' : 'Agregar'}
              </button>
            </div>

            {customError && (
              <p className="text-xs text-[var(--accent-red)] mb-3">{customError}</p>
            )}

            <div className="space-y-3">
              {ZONES.map(zone => {
                const extras = customByZone.get(zone.slug) || [];
                return (
                  <div key={zone.slug} className="p-3 rounded-lg border border-[var(--border-color)] bg-[var(--bg-secondary)]/40">
                    <p className="text-sm font-semibold text-[var(--text-primary)] mb-2">{zone.name}</p>
                    {extras.length === 0 ? (
                      <p className="text-xs text-[var(--text-muted)]">Sin mesas extra</p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {extras.map(t => (
                          <div key={`${t.zone_slug}:${t.table_label}`} className="flex items-center gap-2 px-2 py-1 rounded-lg border border-[var(--border-color)]">
                            <span className="text-xs text-[var(--text-secondary)]">{t.table_label} ({t.capacity}p)</span>
                            <button
                              onClick={() => deleteCustomTable(t.zone_slug, t.table_label)}
                              className="text-[10px] text-[var(--accent-red)] hover:underline"
                            >
                              Quitar
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Operational blocks manager */}
      {showBlocksManager && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => setShowBlocksManager(false)}>
          <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl p-6 max-w-3xl w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-[var(--accent-gold)]">Bloqueos operativos (horarios)</h3>
              <button onClick={() => setShowBlocksManager(false)} className="text-[var(--text-muted)] hover:text-[var(--accent-red)]">✕</button>
            </div>

            <div className="ui-card p-4">
              <p className="text-xs text-[var(--text-secondary)] mb-3">
                Cierra horarios por operación (evento, clima, aforo, etc.). Aplica a todo el restaurante o a una zona específica.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                <input
                  type="date"
                  value={blockDate}
                  onChange={e => setBlockDate(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] text-sm"
                />
                <input
                  type="time"
                  value={blockStart}
                  onChange={e => setBlockStart(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] text-sm"
                />
                <input
                  type="time"
                  value={blockEnd}
                  onChange={e => setBlockEnd(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] text-sm"
                />
                <select
                  value={blockZone}
                  onChange={e => setBlockZone(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] text-sm"
                >
                  <option value="__all__">Todo el restaurante</option>
                  {ZONES.map(z => (
                    <option key={z.slug} value={z.slug}>{z.name}</option>
                  ))}
                </select>
                <button
                  onClick={createOperationalBlock}
                  disabled={creatingBlock}
                  className={`px-3 py-2 rounded-lg text-sm font-semibold ${
                    creatingBlock
                      ? 'bg-[var(--border-color)] text-[var(--text-muted)] cursor-wait'
                      : 'bg-[var(--accent-green)] text-white hover:opacity-90'
                  }`}
                >
                  {creatingBlock ? 'Creando...' : 'Agregar'}
                </button>
              </div>
              <input
                value={blockReason}
                onChange={e => setBlockReason(e.target.value)}
                placeholder="Motivo (opcional)"
                className="mt-2 w-full px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] text-sm"
              />
              {blocksError && <p className="text-xs text-[var(--accent-red)] mt-2">{blocksError}</p>}
            </div>

            <div className="mt-4 ui-card p-4">
              <p className="text-xs text-[var(--text-muted)] mb-3">Bloqueos activos</p>
              {operationalBlocks.length === 0 ? (
                <p className="text-sm text-[var(--text-secondary)]">No hay bloqueos.</p>
              ) : (
                <div className="space-y-2">
                  {operationalBlocks.map(b => (
                    <div key={b.id} className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg border border-[var(--border-color)] bg-[var(--surface-soft)]">
                      <div className="min-w-0">
                        <p className="text-sm text-[var(--text-primary)] font-semibold">
                          {b.block_date} · {b.start_time.slice(0,5)}–{b.end_time.slice(0,5)} {b.zone_slug ? `· Zona: ${b.zone_slug}` : '· Todo el restaurante'}
                        </p>
                        {b.reason && <p className="text-xs text-[var(--text-secondary)] truncate">{b.reason}</p>}
                      </div>
                      <button
                        onClick={() => deleteOperationalBlock(b.id)}
                        className="text-xs px-3 py-1.5 rounded-lg border border-[var(--accent-red)]/40 text-[var(--accent-red)] hover:bg-[var(--accent-red)]/10 shrink-0"
                      >
                        Quitar
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Paste WhatsApp Modal */}
      {showPasteWhatsApp && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => setShowPasteWhatsApp(false)}>
          <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-[var(--accent-gold)]">Pegar reserva desde WhatsApp</h3>
              <button onClick={() => setShowPasteWhatsApp(false)} className="text-[var(--text-muted)] hover:text-[var(--accent-red)]">✕</button>
            </div>

            <p className="text-xs text-[var(--text-secondary)] mb-3">
              Pega el mensaje con etiquetas (Nombre, Teléfono, Documento, Fecha, Hora, Personas, Zona, Notas).
            </p>

            <textarea
              value={whatsText}
              onChange={e => { setWhatsText(e.target.value); setWhatsError(''); setParsedWhats(null); }}
              className="ui-textarea w-full"
              rows={10}
              placeholder={`RESERVA BALI\nNombre: Juan Perez\nTeléfono: +573001234567\nDocumento: CC 1098123456\nFecha: 2026-04-25\nHora: 19:30\nPersonas: 4\nZona (opcional): Fuente\nNotas (opcional): Cumpleaños, sin maní`}
            />

            {whatsError && (
              <div className="mt-3 ui-alert-danger">
                <p className="text-xs text-[var(--accent-red)]">{whatsError}</p>
              </div>
            )}

            {parsedWhats && (
              <div className="mt-4 ui-card p-4">
                <p className="text-xs text-[var(--text-muted)] mb-2">Previsualización</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                  <p><span className="text-[var(--text-muted)]">Nombre:</span> {parsedWhats.first_name} {parsedWhats.last_name}</p>
                  <p><span className="text-[var(--text-muted)]">Tel:</span> {parsedWhats.phone}</p>
                  <p><span className="text-[var(--text-muted)]">Fecha:</span> {parsedWhats.reservation_date}</p>
                  <p><span className="text-[var(--text-muted)]">Hora:</span> {formatTime12(parsedWhats.reservation_time)}</p>
                  <p><span className="text-[var(--text-muted)]">Personas:</span> {parsedWhats.party_size}</p>
                  <p><span className="text-[var(--text-muted)]">Zona:</span> {parsedWhats.zone_preference || '-'}</p>
                  <p className="sm:col-span-2"><span className="text-[var(--text-muted)]">Notas:</span> {parsedWhats.notes || '-'}</p>
                </div>
              </div>
            )}

            <div className="mt-5 flex flex-wrap gap-2 justify-end">
              <button
                onClick={handleParseWhats}
                className="text-xs px-3 py-2 rounded-lg border border-[var(--border-color)] text-[var(--text-secondary)] hover:border-[var(--accent-gold)]"
              >
                Interpretar
              </button>
              <button
                onClick={createFromWhatsAppPaste}
                disabled={!parsedWhats || creatingWhats}
                className={`text-xs px-4 py-2 rounded-lg font-semibold ${
                  !parsedWhats || creatingWhats
                    ? 'bg-[var(--border-color)] text-[var(--text-muted)] cursor-not-allowed'
                    : 'bg-[var(--accent-green)] text-white hover:opacity-90'
                }`}
              >
                {creatingWhats ? 'Creando…' : 'Crear reserva'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Reservation Modal */}
      {showNewReservation && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => setShowNewReservation(false)}>
          <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-[var(--accent-gold)]">
                {newForm.source === 'walkin' && '🚶 Agregar Walk-in'}
                {newForm.source === 'whatsapp' && '💬 Reserva por WhatsApp'}
                {newForm.source === 'admin' && '👤 Nueva Reserva Admin'}
              </h3>
              <button onClick={() => setShowNewReservation(false)} className="text-[var(--text-muted)] hover:text-[var(--accent-red)]">✕</button>
            </div>

            {newForm.source === 'walkin' && (
              <div className="mb-4 p-3 rounded-lg border border-blue-500/20 bg-blue-500/5">
                <p className="text-xs text-blue-400">Esta persona llego sin reserva. Se marcara como &quot;sentado&quot; automaticamente.</p>
              </div>
            )}

            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-[var(--text-muted)] mb-1">Nombre *</label>
                  <input
                    type="text"
                    value={newForm.first_name}
                    onChange={e => setNewForm(f => ({ ...f, first_name: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] text-sm focus:outline-none focus:border-[var(--accent-gold)]"
                    placeholder="Nombre"
                    autoFocus
                  />
                </div>
                <div>
                  <label className="block text-xs text-[var(--text-muted)] mb-1">Apellido *</label>
                  <input
                    type="text"
                    value={newForm.last_name}
                    onChange={e => setNewForm(f => ({ ...f, last_name: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] text-sm focus:outline-none focus:border-[var(--accent-gold)]"
                    placeholder="Apellido"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-[var(--text-muted)] mb-1">Telefono *</label>
                  <input
                    type="tel"
                    value={newForm.phone}
                    onChange={e => setNewForm(f => ({ ...f, phone: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] text-sm focus:outline-none focus:border-[var(--accent-gold)]"
                    placeholder="300 123 4567"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[var(--text-muted)] mb-1">Personas *</label>
                  <select
                    value={newForm.party_size}
                    onChange={e => setNewForm(f => ({ ...f, party_size: parseInt(e.target.value) }))}
                    className="w-full px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] text-sm focus:outline-none focus:border-[var(--accent-gold)]"
                  >
                    {Array.from({ length: 35 }, (_, i) => i + 1).map(n => (
                      <option key={n} value={n}>{n}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-[var(--text-muted)] mb-1">Fecha *</label>
                  <input
                    type="date"
                    value={newForm.reservation_date}
                    onChange={e => setNewForm(f => ({ ...f, reservation_date: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] text-sm focus:outline-none focus:border-[var(--accent-gold)]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[var(--text-muted)] mb-1">Hora *</label>
                  <select
                    value={newForm.reservation_time}
                    onChange={e => setNewForm(f => ({ ...f, reservation_time: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] text-sm focus:outline-none focus:border-[var(--accent-gold)]"
                  >
                    <option value="">Seleccionar...</option>
                    {TIME_SLOT_OPTIONS.map(t => (
                      <option key={t.value} value={t.value}>{t.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {newForm.source !== 'walkin' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-[var(--text-muted)] mb-1">Email</label>
                    <input
                      type="email"
                      value={newForm.email}
                      onChange={e => setNewForm(f => ({ ...f, email: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] text-sm focus:outline-none focus:border-[var(--accent-gold)]"
                      placeholder="correo@ejemplo.com"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[var(--text-muted)] mb-1">Documento</label>
                    <input
                      type="text"
                      value={newForm.document_number}
                      onChange={e => setNewForm(f => ({ ...f, document_number: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] text-sm focus:outline-none focus:border-[var(--accent-gold)]"
                      placeholder="Cedula"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs text-[var(--accent-red)] font-semibold mb-1">Alergias</label>
                <input
                  type="text"
                  value={newForm.allergies}
                  onChange={e => setNewForm(f => ({ ...f, allergies: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--accent-red)]/20 text-[var(--text-primary)] text-sm focus:outline-none focus:border-[var(--accent-red)]"
                  placeholder="Alergias alimentarias..."
                />
              </div>

              <div>
                <label className="block text-xs text-[var(--text-muted)] mb-1">Preferencia de zona</label>
                <select
                  value={newForm.zone_preference}
                  onChange={e => setNewForm(f => ({ ...f, zone_preference: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] text-sm focus:outline-none focus:border-[var(--accent-gold)]"
                >
                  <option value="">Sin preferencia</option>
                  {ZONES.map(z => (
                    <option key={z.slug} value={z.name}>{z.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-[var(--text-muted)] mb-1">Pack</label>
                <select
                  value={newForm.package_id ?? ''}
                  onChange={e => setNewForm(f => ({ ...f, package_id: e.target.value ? Number(e.target.value) : null }))}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] text-sm focus:outline-none focus:border-[var(--accent-gold)]"
                >
                  <option value="">Sin pack</option>
                  {PACKAGES.map(p => (
                    <option key={p.id} value={p.id}>{p.name} ({formatPrice(p.price)})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-[var(--text-muted)] mb-1">Observaciones</label>
                <textarea
                  value={newForm.special_requests}
                  onChange={e => setNewForm(f => ({ ...f, special_requests: e.target.value }))}
                  rows={2}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] text-sm focus:outline-none focus:border-[var(--accent-gold)] resize-none"
                  placeholder="Cumpleanos, evento, notas..."
                />
              </div>

              {newError && (
                <div className="p-2 rounded-lg border border-[var(--accent-red)]/30 bg-[var(--accent-red)]/5">
                  <p className="text-xs text-[var(--accent-red)]">{newError}</p>
                </div>
              )}

              <button
                onClick={submitNewReservation}
                disabled={submittingNew}
                className={`w-full py-3 rounded-xl font-bold transition-all ${
                  submittingNew
                    ? 'bg-[var(--border-color)] text-[var(--text-muted)] cursor-wait'
                    : newForm.source === 'walkin'
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : newForm.source === 'whatsapp'
                    ? 'bg-[#25D366] text-white hover:bg-[#20BD5A]'
                    : 'bg-[var(--accent-gold)] text-[var(--bg-primary)] hover:bg-[var(--accent-gold-light)]'
                }`}
              >
                {submittingNew ? 'Creando...' : (
                  newForm.source === 'walkin' ? 'Agregar y Sentar' :
                  newForm.source === 'whatsapp' ? 'Crear Reserva WhatsApp' :
                  'Crear Reserva'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
