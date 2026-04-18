export default function DisclaimerBanner({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <p className="text-xs text-[var(--accent-amber)] flex items-center gap-1">
        <span>⚠️</span>
        Mesa sujeta a disponibilidad al momento de llegar.
      </p>
    );
  }

  return (
    <div className="border border-[var(--accent-amber)]/30 bg-[var(--accent-amber)]/5 rounded-lg p-4">
      <div className="flex items-start gap-3">
        <span className="text-2xl shrink-0">⚠️</span>
        <div>
          <p className="text-sm font-semibold text-[var(--accent-amber)]">Importante</p>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Este mapa es una referencia visual de donde se ubicará. No se asegura al 100%
            ya que puede haber inconvenientes o cambios de último momento.
            Le confirmaremos su mesa al momento de llegar.
          </p>
        </div>
      </div>
    </div>
  );
}
