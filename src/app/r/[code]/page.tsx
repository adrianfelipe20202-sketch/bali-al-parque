import { redirect } from 'next/navigation';

export default async function ReservationShortLinkPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const clean = (code || '').trim().slice(0, 8).toUpperCase();
  if (!/^[A-Z0-9]{6,8}$/.test(clean)) {
    redirect('/mi-reserva');
  }
  redirect(`/mi-reserva?code=${encodeURIComponent(clean)}`);
}

