# Bali al Parque — Sistema de Reservas

## Stack
- Next.js 16 + TypeScript + Tailwind CSS 4
- Supabase (knqfmtzxwjlxwbckesek)
- Vercel (pendiente deploy)

## Dev
```bash
npx next dev --port 3001
```

## Estructura
- 11 zonas, 62 mesas
- Zonas merge: Bar (M40-M50), Tempasar (25-30B), VIP (V1-V3)
- Zonas solo Jue-Dom: VIP, Templo, Pantalla, Suggarnasa
- Merge solo mesas ADYACENTES consecutivas (no cualquiera con cualquiera)
- Layouts SVG en `src/lib/zone-layouts.ts` basados en croquis real del restaurante
- Bar = forma rombo, Fuente = circulo, Tempasar = rombo, VIP = cuadrado

## Archivos clave
- `src/lib/zones-data.ts` — Datos zonas, mesas, paquetes, reglas merge
- `src/lib/zone-layouts.ts` — Posiciones SVG exactas, validacion adyacencia
- `src/components/TableMap.tsx` — Mapa interactivo SVG (componente principal)
- `supabase/schema.sql` — SQL para tabla reservations + RLS

## Admin
- URL: /admin → password: env ADMIN_PASSWORD (default: bali2026admin)
- Dashboard: /admin/dashboard (reservas, export Excel, stats)
- Mapa vivo: /admin/mapa

## Pendiente
- Ejecutar `supabase/schema.sql` en Supabase SQL Editor
- Deploy Vercel
- WhatsApp Business (futuro, Adrian no tiene acceso aun)
