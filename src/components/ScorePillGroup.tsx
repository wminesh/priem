interface Props {
  label: string;
  value: number | null;
  labels: Record<number, { short: string; guide: string }>;
  activeClass: string;
  onChange: (next: number | null) => void;
}

export function ScorePillGroup({ label, value, labels, activeClass, onChange }: Props) {
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="min-w-0 text-[11px]">
        <span className="font-medium text-slate-600">{label}</span>
        {value !== null && (
          <span className="ml-1.5 text-slate-400">{labels[value].short}</span>
        )}
      </div>
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((n) => {
          const active = value === n;
          return (
            <button
              key={n}
              type="button"
              title={`${n} · ${labels[n].short} — ${labels[n].guide}`}
              onClick={() => onChange(active ? null : n)}
              className={`h-6 w-6 rounded-md text-[11px] font-semibold transition ${
                active
                  ? activeClass
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
              }`}
            >
              {n}
            </button>
          );
        })}
      </div>
    </div>
  );
}
