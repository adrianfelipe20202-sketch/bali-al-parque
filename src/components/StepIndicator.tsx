'use client';

interface Step {
  num: number;
  label: string;
}

const DEFAULT_STEPS: Step[] = [
  { num: 1, label: 'Datos' },
  { num: 2, label: 'Zona' },
  { num: 3, label: 'Mesa' },
  { num: 4, label: 'Confirmar' },
];

const LARGE_GROUP_STEPS: Step[] = [
  { num: 1, label: 'Datos' },
  { num: 2, label: 'Confirmar' },
];

export default function StepIndicator({ current, largeGroup }: { current: number; largeGroup?: boolean }) {
  const steps = largeGroup ? LARGE_GROUP_STEPS : DEFAULT_STEPS;

  return (
    <div className="flex items-center justify-center gap-2 py-6">
      {steps.map((step, i) => (
        <div key={step.num} className="flex items-center gap-2">
          <div
            className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all shadow-sm ${
              step.num < current
                ? 'step-completed'
                : step.num === current
                ? 'step-active'
                : 'step-pending'
            }`}
          >
            {step.num < current ? '✓' : step.num}
          </div>
          <span
            className={`text-xs hidden sm:inline ${
              step.num === current
                ? 'text-[var(--accent-green)] font-semibold'
                : 'text-[var(--text-muted)]'
            }`}
          >
            {step.label}
          </span>
          {i < steps.length - 1 && (
            <div
              className={`w-8 sm:w-12 h-0.5 ${
                step.num < current ? 'bg-[var(--accent-gold)]' : 'bg-[var(--border-color)]'
              }`}
            />
          )}
        </div>
      ))}
    </div>
  );
}
