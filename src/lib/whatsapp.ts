// CAMBIAR ESTE NUMERO por el WhatsApp real de Bali al Parque
const WHATSAPP_NUMBER = '573001234567';

export function getWhatsAppReservationLink(data: {
  name: string;
  date: string;
  time: string;
  partySize: number;
  code: string;
  packageName?: string;
}): string {
  let msg = `Hola Bali al Parque! Acabo de hacer mi reserva:\n\n`;
  msg += `Codigo: *${data.code}*\n`;
  msg += `Nombre: ${data.name}\n`;
  msg += `Fecha: ${data.date}\n`;
  msg += `Hora: ${data.time}\n`;
  msg += `Personas: ${data.partySize}\n`;
  if (data.packageName) {
    msg += `\nPaquete: *${data.packageName}*\n`;
    msg += `Quiero confirmar mi paquete y realizar el pago.\n`;
  }
  msg += `\nQuedo atento a la confirmacion!`;

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
}

export function getWhatsAppPaymentLink(data: {
  code: string;
  packageName: string;
  packagePrice: string;
  name: string;
}): string {
  let msg = `Hola! Quiero confirmar y pagar mi paquete de reserva:\n\n`;
  msg += `Codigo reserva: *${data.code}*\n`;
  msg += `Nombre: ${data.name}\n`;
  msg += `Paquete: *${data.packageName}*\n`;
  msg += `Precio: ${data.packagePrice}\n`;
  msg += `\nPor favor indicame como realizar el pago.`;

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
}

export { WHATSAPP_NUMBER };
