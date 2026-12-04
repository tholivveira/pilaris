import GlassCard from "@/components/glass/GlassCard";

export default function IdentityCard({ user }) {
  const name = user?.full_name || user?.email?.split("@")[0] || "Estudante";
  const initial = name.trim().charAt(0).toUpperCase();

  return (
    <GlassCard radius="lg" className="p-5 sm:p-7">
      <div className="flex items-center gap-4">
        <span
          aria-hidden="true"
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-brand font-heading text-[22px] font-extrabold text-brand-ink"
        >
          {initial}
        </span>
        <div className="min-w-0">
          <h1 className="display-title truncate text-[24px] text-ink">{name}</h1>
          {user?.email ? <p className="mt-1 truncate text-[12.5px] text-ink-muted">{user.email}</p> : null}
        </div>
      </div>
      <p className="mt-4 text-[12.5px] leading-relaxed text-ink-soft">
        Ajuste o tema, o vidro e o tamanho da interface conforme o seu aparelho.
      </p>
    </GlassCard>
  );
}