interface Props {
  label: string;
  value: string;
}

export default function StatCard({ label, value }: Props) {
  return (
    <div className="rounded-xl border border-stone/40 bg-cream px-5 py-4">
      <p className="font-serif text-2xl leading-none text-ink">{value}</p>
      <p className="mt-2 text-[10px] font-medium uppercase tracking-[0.15em] text-stone-text">
        {label}
      </p>
    </div>
  );
}
