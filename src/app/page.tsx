import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export default function Home() {
  return (
    <>
      <Header />
      <main className="flex-1">
        {/* Hero */}
        <section className="relative min-h-[80vh] flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-[var(--bg-primary)] via-[var(--bg-secondary)] to-[var(--bg-primary)]" />
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-20 left-10 text-6xl">🌴</div>
            <div className="absolute top-40 right-20 text-4xl">🌺</div>
            <div className="absolute bottom-32 left-1/4 text-5xl">🍃</div>
            <div className="absolute bottom-20 right-1/3 text-4xl">🕯️</div>
          </div>

          <div className="relative z-10 text-center px-4 max-w-3xl">
            <p className="text-[var(--accent-gold)] tracking-[0.3em] text-sm uppercase mb-4 font-semibold">
              Bienvenido a
            </p>
            <h1 className="text-5xl sm:text-7xl font-bold text-[var(--text-primary)] tracking-tight">
              BALI AL PARQUE
            </h1>
            <p className="text-[var(--accent-gold)] tracking-[0.2em] text-sm uppercase mt-2">
              Restaurante & Bar
            </p>

            <p className="mt-8 text-lg text-[var(--text-secondary)] max-w-xl mx-auto leading-relaxed">
              Vive una experiencia unica en un ambiente tropical.
              Reserva tu mesa y elige exactamente donde quieres estar.
            </p>

            <Link
              href="/reservar"
              className="inline-block mt-10 px-10 py-4 bg-[var(--accent-gold)] text-[var(--bg-primary)] rounded-xl font-bold text-lg hover:bg-[var(--accent-gold-light)] transition-all hover:scale-105 shadow-lg shadow-[var(--accent-gold)]/20"
            >
              Reservar Ahora
            </Link>

            <div className="mt-12 flex items-center justify-center gap-8 text-sm text-[var(--text-muted)]">
              <div className="flex items-center gap-2">
                <span>🕐</span>
                <span>12:00 PM - 12:00 AM</span>
              </div>
              <div className="flex items-center gap-2">
                <span>📍</span>
                <span>Bogota, Colombia</span>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="max-w-5xl mx-auto px-4 py-20">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl p-6 text-center">
              <span className="text-4xl">🗺️</span>
              <h3 className="text-[var(--accent-gold)] font-semibold mt-4 mb-2">Elige tu zona</h3>
              <p className="text-sm text-[var(--text-secondary)]">
                11 zonas diferentes: Bar, VIP, Tempasar, Tarima y mas.
                Cada una con su propio estilo.
              </p>
            </div>
            <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl p-6 text-center">
              <span className="text-4xl">🪑</span>
              <h3 className="text-[var(--accent-gold)] font-semibold mt-4 mb-2">Selecciona tu mesa</h3>
              <p className="text-sm text-[var(--text-secondary)]">
                Mapa visual interactivo. Ve exactamente donde te vas a sentar.
                Mesas desde 2 hasta 35 personas.
              </p>
            </div>
            <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl p-6 text-center">
              <span className="text-4xl">🎉</span>
              <h3 className="text-[var(--accent-gold)] font-semibold mt-4 mb-2">Celebra con nosotros</h3>
              <p className="text-sm text-[var(--text-secondary)]">
                Paquetes de celebracion desde $25.000.
                Globos, cocteles, postres y petalos.
              </p>
            </div>
          </div>
        </section>

        {/* Quick links */}
        <section className="max-w-3xl mx-auto px-4 pb-12">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Link
              href="/menu"
              className="p-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] hover:border-[var(--accent-gold)]/50 transition-colors text-center"
            >
              <span className="text-2xl">📋</span>
              <p className="text-sm font-semibold text-[var(--accent-gold)] mt-2">Ver Menu</p>
            </Link>
            <Link
              href="/mapa-restaurante"
              className="p-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] hover:border-[var(--accent-gold)]/50 transition-colors text-center"
            >
              <span className="text-2xl">🗺️</span>
              <p className="text-sm font-semibold text-[var(--accent-gold)] mt-2">Ver Zonas</p>
            </Link>
            <Link
              href="/mi-reserva"
              className="p-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] hover:border-[var(--accent-gold)]/50 transition-colors text-center"
            >
              <span className="text-2xl">🔍</span>
              <p className="text-sm font-semibold text-[var(--accent-gold)] mt-2">Mi Reserva</p>
            </Link>
          </div>
        </section>

        {/* Disclaimer */}
        <section className="max-w-3xl mx-auto px-4 pb-20">
          <div className="border border-[var(--accent-amber)]/20 bg-[var(--accent-amber)]/5 rounded-xl p-6 text-center">
            <p className="text-sm text-[var(--text-secondary)]">
              <span className="text-[var(--accent-amber)] font-semibold">Nota:</span>{' '}
              El mapa de mesas es una referencia visual para que tengas una idea de tu ubicacion.
              La mesa final sera confirmada por nuestro equipo al momento de tu llegada.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
