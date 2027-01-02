import GlassCard from "@/components/glass/GlassCard";
import ProfilePhoto from "@/components/perfil/ProfilePhoto";

export default function IdentityCard({ user }) {
  const name = user?.full_name || user?.email?.split("@")[0] || "Estudante";
  const initial = name.trim().charAt(0).toUpperCase();

  return (
    <GlassCard radius="lg" className="relative overflow-hidden p-5 sm:p-7">
      <div aria-hidden="true" className="blueprint-grid-fine pointer-events-none absolute inset-0 opacity-30" />
      <div className="relative">
        <ProfilePhoto initial={initial}>
          <h1 className="display-title truncate text-[26px] text-ink">{name}</h1>
          {user?.email ? <p className="mt-1 truncate text-[13px] text-ink-muted">{user.email}</p> : null}
        </ProfilePhoto>
      </div>
    </GlassCard>
  );
}