// CAMBIAR ESTE NUMERO por el WhatsApp real de Bali al Parque
const WHATSAPP_NUMBER = '573172254545';

export function getWhatsAppReservationLink(data: {
  name: string;
  date: string;
  time: string;
  partySize: number;
  code: string;
  packageName?: string;
}): string {
  const site = (process.env.NEXT_PUBLIC_SITE_URL || 'https://bali-al-parque-reservas.vercel.app').replace(/\/+$/, '');
  // Mantener el link corto: WhatsApp codifica todo el texto en el URL.
  const base = `Hola! Soy ${data.name}.`;
  const core = `Reserva Bali al Parque. Código: *${data.code}*.`;
  const when = `(${data.date} ${data.time}, ${data.partySize} pers.)`;
  const pkg = data.packageName ? ` Paquete: *${data.packageName}*.` : '';
  const link = ` Ver: ${site}/r/${data.code}`;
  const ask = ` ¿Me confirmas por favor?`;
  const msg = `${base} ${core} ${when}.${pkg}${link}${ask}`;

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
}

export function getWhatsAppPaymentLink(data: {
  code: string;
  packageName: string;
  packagePrice: string;
  name: string;
}): string {
  const msg =
    `Hola! Soy ${data.name}. ` +
    `Quiero pagar mi paquete. ` +
    `Código: *${data.code}*. ` +
    `Paquete: *${data.packageName}* (${data.packagePrice}). ` +
    `¿Me indicas cómo hago el pago?`;

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
}

export function getWhatsAppSelfConfirmationLink(data: {
  phone: string;
  code: string;
  name: string;
  date: string;
  time: string;
  partySize: number;
  tableText?: string;
  packageName?: string;
}): string | null {
  const phoneDigits = data.phone.replace(/\D/g, '');
  if (phoneDigits.length < 10) {
    return null;
  }
  const normalizedPhone = phoneDigits.length === 10 ? `57${phoneDigits}` : phoneDigits;

  const pkg = data.packageName ? ` Paquete: ${data.packageName}.` : '';
  const table = data.tableText ? ` ${data.tableText}.` : '';
  const msg =
    `Hola ${data.name}, tu reserva en Bali al Parque fue creada.` +
    ` Código: ${data.code}. Fecha: ${data.date}. Hora: ${data.time}.` +
    ` Personas: ${data.partySize}.${table}${pkg}`;

  return `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(msg)}`;
}

export { WHATSAPP_NUMBER };
