export default function ResultGrid({ items }) {
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
      {items.map((item) => (
        <div key={item.label} className="rounded-[16px] border border-ink/10 bg-ink/[0.04] px-3 py-2.5">
          <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-ink-muted">{item.label}</p>
          <p className="num mt-1.5 text-[15px] font-semibold leading-none text-ink">
            {item.value}
            {item.unit ? <span className="ml-1 text-[10.5px] font-medium text-ink-muted">{item.unit}</span> : null}
          </p>
        </div>
      ))}
    </div>
  );
}