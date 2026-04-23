import { Suspense } from 'react';
import MiReservaClient from './MiReservaClient';

export default function MiReservaPage() {
  return (
    <Suspense>
      <MiReservaClient />
    </Suspense>
  );
}
