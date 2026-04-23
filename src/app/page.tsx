import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export default function Home() {
  return (
    <>
      <Header />
      <main className="flex-1">
        <section className="relative overflow-hidden min-h-[88vh] flex items-center bali-botanical">
          <div className="bali-elephant-watermark" />
          <div className="absolute inset-0">
            <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/35 to-[var(--bg-primary)]" />
            <div className="absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full bg-[var(--accent-green)]/8 blur-2xl" />
            <div className="absolute top-24 -right-24 w-[440px] h-[440px] rounded-full bg-[var(--accent-purple)]/8 blur-2xl" />
          </div>

          <div className="ui-container py-20 sm:py-28 relative z-10">
            <div className="max-w-3xl">
              <p className="text-[var(--accent-gold)] tracking-[0.35em] text-xs uppercase font-semibold mb-4">
                Bali al Parque · Bucaramanga
              </p>
              <h1 className="ui-title text-5xl sm:text-6xl leading-[1.05]">
                Un viaje de sabores y naturaleza.
              </h1>
              <p className="mt-6 text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed max-w-2xl">
                Un oasis tropical de comida fusión en medio de la ciudad: senderos escondidos,
                luz cálida y una experiencia que se siente desde el primer scroll.
              </p>

              <div className="mt-9 flex flex-wrap gap-3">
                <Link href="/reservar" className="ui-btn-primary">
                  Reserva tu mesa
                </Link>
                <Link href="/menu" className="ui-btn-secondary">
                  Ver menú fusión
                </Link>
                <Link href="/mapa-restaurante" className="ui-btn-ghost">
                  Explorar zonas
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[var(--text-muted)]">
                <span className="inline-flex items-center gap-2">
                  <span className="text-[var(--accent-gold)]">⏳</span> 12:00 - 00:00
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="text-[var(--accent-gold)]">📍</span> Bucaramanga, Colombia
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="text-[var(--accent-gold)]">🐘</span> El elefante te guía
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="ui-container pb-16">
          <div className="pt-14 pb-6">
            <p className="text-[var(--accent-gold)] tracking-[0.3em] text-xs uppercase font-semibold mb-2">
              La experiencia Bali
            </p>
            <h2 className="ui-title">No es solo una mesa. Es un recorrido.</h2>
            <p className="ui-subtitle mt-2 max-w-2xl">
              Caminos, túneles de luz y rincones vivos. Aquí la reserva se siente como entrar al lugar.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-5 ui-card ui-card-hover p-6 relative overflow-hidden">
              <div className="absolute inset-0 opacity-40 bali-botanical" />
              <div className="relative">
                <p className="text-3xl">🐘</p>
                <h3 className="mt-3 text-lg font-semibold text-[var(--accent-gold-light)]">El elefante</h3>
                <p className="text-sm text-[var(--text-secondary)] mt-2">
                  El guardián del oasis: una presencia majestuosa que marca el inicio del viaje.
                </p>
              </div>
            </div>

            <div className="md:col-span-7 ui-card ui-card-hover p-6">
              <p className="text-3xl">✨</p>
              <h3 className="mt-3 text-lg font-semibold text-[var(--accent-gold-light)]">Senderos y túnel luminoso</h3>
              <p className="text-sm text-[var(--text-secondary)] mt-2">
                Profundidad, sombras y luz cálida. Navega por zonas como si estuvieras explorando el lugar.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="ui-chip bg-[var(--accent-green)]/15 text-[var(--accent-green)]">Parallax suave</span>
                <span className="ui-chip bg-[var(--accent-amber)]/15 text-[var(--accent-amber)]">Texturas orgánicas</span>
                <span className="ui-chip bg-[var(--accent-gold)]/15 text-[var(--accent-gold)]">Detalles cálidos</span>
              </div>
            </div>
          </div>
        </section>

        <section className="ui-container pb-12">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Link
              href="/menu"
              className="ui-card ui-card-hover p-5 text-center"
            >
              <span className="text-2xl">📋</span>
              <p className="text-sm font-semibold text-[var(--accent-green)] mt-2">Ver Menú</p>
            </Link>
            <Link
              href="/mapa-restaurante"
              className="ui-card ui-card-hover p-5 text-center"
            >
              <span className="text-2xl">🗺️</span>
              <p className="text-sm font-semibold text-[var(--accent-green)] mt-2">Ver Zonas</p>
            </Link>
            <Link
              href="/mi-reserva"
              className="ui-card ui-card-hover p-5 text-center"
            >
              <span className="text-2xl">🔍</span>
              <p className="text-sm font-semibold text-[var(--accent-green)] mt-2">Mi Reserva</p>
            </Link>
          </div>
        </section>

        <section className="ui-container pb-20">
          <div className="ui-alert-warning text-center">
            <p className="text-sm text-[var(--text-secondary)]">
              <span className="text-[var(--accent-amber)] font-semibold">Nota:</span>{' '}
              El mapa de mesas es una referencia visual para que tengas una idea de tu ubicación.
              La mesa final siempre se confirma por el equipo del restaurante al momento de llegar.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
