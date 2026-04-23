import type { NextRequest } from 'next/server';

// Simple admin auth:
// - The admin "token" is the same as ADMIN_PASSWORD.
// - Clients store it in sessionStorage and send as Bearer <token>.
export function isAdminRequest(req: NextRequest): boolean {
  const authHeader = req.headers.get('authorization');
  return !!authHeader && authHeader === `Bearer ${process.env.ADMIN_PASSWORD}`;
}

