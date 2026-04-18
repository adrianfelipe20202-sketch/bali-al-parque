import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const password = typeof body.password === 'string' ? body.password.trim() : '';

    if (!password || password.length > 100) {
      return NextResponse.json({ error: 'Contraseña invalida' }, { status: 400 });
    }

    if (password === process.env.ADMIN_PASSWORD) {
      return NextResponse.json({ token: process.env.ADMIN_PASSWORD });
    }

    await new Promise(r => setTimeout(r, 500 + Math.random() * 500));

    return NextResponse.json({ error: 'Contraseña incorrecta' }, { status: 401 });
  } catch {
    return NextResponse.json({ error: 'Solicitud invalida' }, { status: 400 });
  }
}
