export default function Footer() {
  return (
    <footer className="border-t border-[var(--border-color)] bg-[var(--surface-soft)] mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          <div className="text-center md:text-left">
            <p className="text-[var(--accent-green)] font-bold tracking-wider">BALI AL PARQUE</p>
            <p className="text-xs text-[var(--text-muted)] mt-1">Naturaleza, cocina y celebración</p>
          </div>
          <div className="text-center">
            <p className="text-sm text-[var(--text-secondary)]">Horario: 12:00 PM - 12:00 AM</p>
            <p className="text-xs text-[var(--text-muted)] mt-1">Bogotá, Colombia</p>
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
