export default function Footer() {
  return (
    <footer className="border-t border-[var(--border-color)] bg-[var(--bg-secondary)] mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-center md:text-left">
            <p className="text-[var(--accent-gold)] font-bold tracking-wider">BALI AL PARQUE</p>
            <p className="text-xs text-[var(--text-muted)] mt-1">Restaurante & Bar</p>
          </div>
          <div className="text-center">
            <p className="text-sm text-[var(--text-secondary)]">Horario: 12:00 PM - 12:00 AM</p>
          </div>
          <div className="text-center md:text-right">
            <p className="text-xs text-[var(--text-muted)]">
              &copy; {new Date().getFullYear()} Bali al Parque. Todos los derechos reservados.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
