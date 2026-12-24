export default function AppBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-surface" />
      <div className="absolute inset-0 blueprint-grid opacity-80" />
      <div
        className="absolute -top-44 left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full blur-[110px]"
        style={{ background: "radial-gradient(circle, var(--brand-glow), transparent 68%)" }}
      />
      <div
        className="glass-drift absolute -right-28 top-[38%] h-[380px] w-[380px] rounded-full blur-[120px]"
        style={{ background: "radial-gradient(circle, var(--brand2-glow), transparent 70%)" }}
      />
      <div
        className="glass-drift absolute -left-32 bottom-[4%] h-[440px] w-[440px] rounded-full blur-[110px] [animation-delay:-13s]"
        style={{ background: "radial-gradient(circle, var(--brand-glow), transparent 70%)" }}
      />
      <div
        className="absolute inset-x-0 top-0 h-[440px]"
        style={{ background: "linear-gradient(180deg, var(--bg-top), transparent)" }}
      />
    </div>
  );
}